"use client";

import { useId, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, Pencil, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { fmtBytes, prepareImage, RESIZE_PRESET } from "@/lib/image-resize";
import { channelLabel } from "@/lib/review-channels";
import {
  cleanProofInput,
  MAX_PROOF_BYTES,
  MAX_PROOF_CAPTION,
  MAX_PROOF_SOURCE_BYTES,
  MAX_PROOFS,
  PROOF_BUCKET,
  PROOF_TYPES,
  proofPath,
  proofToInput,
  sortProofs,
  type ReportProofInput,
} from "@/lib/review-report-proof";
import { addReviewReportProof, deleteReviewReportProof, updateReviewReportProof } from "@/app/dashboard/reports/actions";
import type { MonthChannelOption } from "./ReportMonthForm";

/** 증빙 자료 한 장 — month 는 그 달의 1일(YYYY-MM-01) 또는 null. url 은 편집 화면에서만 쓰는 1시간짜리 미리보기 주소 */
export type ExistingProof = {
  id: string;
  path: string;
  caption: string;
  channel: string;
  month: string | null;
  width: number | null;
  height: number | null;
  bytes: number | null;
  created_at: string;
  url: string | null;
};

const INPUT = "w-full rounded-xl border bg-background px-3 py-2 text-sm outline-none focus:border-accent";
const LABEL = "block text-xs font-medium text-muted-foreground";
const monthName = (ym: string) => `${ym.slice(0, 4)}년 ${Number(ym.slice(5, 7))}월`;
const shortChannel = (ch: string) => channelLabel(ch).replace(/\s*\(.*\)$/, "");
const tagOf = (p: { month: string | null; channel: string }) =>
  `${p.month ? monthName(p.month) : "달 구분 없음"} · ${p.channel ? shortChannel(p.channel) : "채널 구분 없음"}`;

/**
 * 결과 보고서 편집 화면의 '증빙 자료' 카드 — 플랫폼 통계 화면 캡처를 올리고, 설명·채널·달을 붙인다.
 * 파일은 브라우저에서 줄인 뒤 비공개 버킷에 올리고(저장소 권한: 보고서 소유자·운영자), 서버 액션이 줄을 만든다.
 * 보고서에서는 공유 링크를 가진 사람만 /r/<token>/proof/<id> 로 본다.
 */
export function ReportProofs({
  reportId,
  proofs,
  months,
  reportChannels,
  otherChannels,
}: {
  reportId: string;
  proofs: ExistingProof[];
  /** 고를 수 있는 달(YYYY-MM), 최근 달부터 */
  months: string[];
  reportChannels: MonthChannelOption[];
  otherChannels: MonthChannelOption[];
}) {
  const uid = useId();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  // 다음에 올릴 캡처에 붙일 채널·달 — 한 달치를 여러 장 올릴 때 한 번만 고르면 된다
  const [tag, setTag] = useState<{ channel: string; month: string }>({ channel: "", month: "" });
  const [busy, setBusy] = useState<{ done: number; total: number } | null>(null);
  const [notes, setNotes] = useState<string[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<ReportProofInput>({ caption: "", channel: "", month: "" });
  const [editErr, setEditErr] = useState<{ text: string; field: keyof ReportProofInput | null } | null>(null);

  const list = sortProofs(proofs);
  const locked = pending || !!busy;
  const full = proofs.length >= MAX_PROOFS;

  const channelOptions = (current: string) => {
    const known = [...reportChannels, ...otherChannels].some((c) => c.key === current);
    return (
      <>
        <option value="">채널 구분 없음</option>
        {reportChannels.length > 0 && (
          <optgroup label="이 보고서의 채널">
            {reportChannels.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
          </optgroup>
        )}
        <optgroup label={reportChannels.length > 0 ? "다른 채널" : "채널"}>
          {otherChannels.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
          {current && !known && <option value={current}>{current}</option>}
        </optgroup>
      </>
    );
  };
  const monthOptions = (current: string) => {
    const all = current && !months.includes(current) ? [current, ...months] : months;
    return (
      <>
        <option value="">달 구분 없음</option>
        {all.map((m) => <option key={m} value={m}>{monthName(m)}</option>)}
      </>
    );
  };

  async function upload(files: File[]) {
    if (files.length === 0 || locked) return;
    const out: string[] = [];
    const room = Math.max(0, MAX_PROOFS - proofs.length);
    const picked = files.slice(0, room);
    if (files.length > picked.length) out.push(`보고서 하나에 ${MAX_PROOFS}장까지 올릴 수 있어 ${files.length - picked.length}장은 올리지 않았습니다.`);
    if (picked.length === 0) return setNotes(out);

    setNotes([]);
    setEditing(null);
    setBusy({ done: 0, total: picked.length });
    const supabase = createClient();
    let added = 0;
    for (const [i, file] of picked.entries()) {
      const fail = (why: string) => out.push(`${file.name} — ${why}`);
      try {
        if (!PROOF_TYPES.includes(file.type)) { fail("JPG·PNG·WebP 이미지만 올릴 수 있습니다."); continue; }
        if (file.size > MAX_PROOF_SOURCE_BYTES) { fail(`파일이 너무 큽니다(${fmtBytes(file.size)}). 20MB 이하로 올려주세요.`); continue; }
        const prepared = await prepareImage(file, RESIZE_PRESET["report-proofs"]);
        const path = proofPath(reportId, crypto.randomUUID(), prepared.contentType);
        if (!path) { fail("JPG·PNG·WebP 이미지만 올릴 수 있습니다."); continue; }
        if (prepared.blob.size > MAX_PROOF_BYTES) { fail(`줄인 뒤에도 4MB 가 넘습니다(${fmtBytes(prepared.blob.size)}). 화면을 나눠 캡처해 올려주세요.`); continue; }
        const { error } = await supabase.storage.from(PROOF_BUCKET).upload(path, prepared.blob, { contentType: prepared.contentType, upsert: false });
        if (error) { fail("올리지 못했습니다. 로그인 상태를 확인한 뒤 다시 시도해주세요."); continue; }
        const r = await addReviewReportProof(reportId, { path, width: prepared.width || null, height: prepared.height || null }, { caption: "", channel: tag.channel, month: tag.month });
        if (!r.ok) {
          // 줄을 만들지 못했으면 올린 파일도 거둔다(남으면 아무도 못 보는 파일이 된다)
          await supabase.storage.from(PROOF_BUCKET).remove([path]);
          fail(r.error);
          continue;
        }
        added += 1;
      } catch {
        fail("올리지 못했습니다. 다시 시도해주세요.");
      } finally {
        setBusy({ done: i + 1, total: picked.length });
      }
    }
    setBusy(null);
    setNotes(out);
    if (added > 0) router.refresh();
  }

  function openEdit(p: ExistingProof) {
    setEditErr(null);
    setDraft(proofToInput(p));
    setEditing(p.id);
  }

  function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const c = cleanProofInput(draft);
    if (!c.ok) return setEditErr({ text: c.error, field: c.field });
    setEditErr(null);
    const id = editing;
    startTransition(async () => {
      const r = await updateReviewReportProof(reportId, id, draft);
      if (!r.ok) return setEditErr({ text: r.error, field: "field" in r && r.field ? r.field : null });
      setEditing(null);
      router.refresh();
    });
  }

  function remove(p: ExistingProof) {
    if (!window.confirm(`${tagOf(p)} 캡처를 삭제할까요? 보고서에서도 빠집니다.`)) return;
    setNotes([]);
    startTransition(async () => {
      const r = await deleteReviewReportProof(reportId, p.id);
      if (!r.ok) return setNotes([r.error]);
      if (editing === p.id) setEditing(null);
      router.refresh();
    });
  }

  const bad = (key: keyof ReportProofInput) => (editErr?.field === key ? " border-danger" : " border-border");

  return (
    <section className="rounded-3xl glass-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-2">
          <h2 className="text-lg font-semibold tracking-tight">증빙 자료</h2>
          <span className="text-xs text-muted-foreground">{proofs.length}장</span>
        </div>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={locked || full}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-xs font-medium hover:bg-muted disabled:opacity-50"
        >
          {busy ? <Loader2 className="size-3.5 animate-spin" /> : <ImagePlus className="size-3.5" />}
          {busy ? `올리는 중 ${Math.min(busy.done + 1, busy.total)}/${busy.total}` : "캡처 올리기"}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept={PROOF_TYPES.join(",")}
          multiple
          hidden
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = "";
            void upload(files);
          }}
        />
      </div>
      <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
        샤오홍슈·따중디엔핑 같은 플랫폼의 통계 화면 캡처를 올리면 보고서 맨 아래 &lsquo;증빙 자료&rsquo;에 실립니다. 공유 링크를 가진 사람만 볼 수 있고, 링크 열람을 끄면 캡처도 함께 닫힙니다.
        계정 정보나 다른 사람의 연락처가 보이는 부분은 가리고 올려주세요. 긴 화면은 나눠서 캡처해야 인쇄본에서도 읽힙니다.
      </p>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-tag-month`} className={LABEL}>올릴 캡처의 달</label>
          <select id={`${uid}-tag-month`} value={tag.month} onChange={(e) => setTag((t) => ({ ...t, month: e.target.value }))} disabled={locked} className={`mt-1 border-border ${INPUT}`}>
            {monthOptions(tag.month)}
          </select>
        </div>
        <div>
          <label htmlFor={`${uid}-tag-ch`} className={LABEL}>올릴 캡처의 채널</label>
          <select id={`${uid}-tag-ch`} value={tag.channel} onChange={(e) => setTag((t) => ({ ...t, channel: e.target.value }))} disabled={locked} className={`mt-1 border-border ${INPUT}`}>
            {channelOptions(tag.channel)}
          </select>
        </div>
      </div>
      <p className="mt-1.5 text-[11px] text-muted-foreground">
        JPG·PNG·WebP, 여러 장을 한 번에 고를 수 있습니다(보고서 하나에 {MAX_PROOFS}장까지). 달·채널·설명은 올린 뒤에도 고칠 수 있습니다.
      </p>

      {notes.length > 0 && (
        <ul role="alert" className="mt-3 space-y-1 rounded-2xl bg-muted/60 px-4 py-3 text-xs text-danger">
          {notes.map((n) => <li key={n} className="break-words">{n}</li>)}
        </ul>
      )}

      {list.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">아직 올린 캡처가 없습니다. 플랫폼 통계 화면을 캡처해 올리면 보고서의 수치를 뒷받침하는 자료로 함께 전달됩니다.</p>
      ) : (
        <ul className="mt-4 divide-y divide-border/60">
          {list.map((p) => {
            const name = tagOf(p);
            return (
              <li key={p.id} className="py-3">
                <div className="flex items-start gap-3">
                  {p.url ? (
                    <a href={p.url} target="_blank" rel="noreferrer" title="원본 크기로 열기" className="block size-20 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                      {/* 비공개 파일의 1시간짜리 미리보기 주소 */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.url} alt={`${name} 캡처`} loading="lazy" className="size-full object-cover object-top" />
                    </a>
                  ) : (
                    <div className="grid size-20 shrink-0 place-items-center rounded-xl border border-border bg-muted text-[10px] text-muted-foreground">미리보기 없음</div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium">
                      {/* 좁은 화면에서 '샤오홍/슈'처럼 낱말 가운데가 끊기지 않게 조각마다 한 줄로 */}
                      <span className="whitespace-nowrap">{p.month ? monthName(p.month) : "달 구분 없음"}</span>{" "}
                      <span className="whitespace-nowrap font-normal text-muted-foreground">· {p.channel ? shortChannel(p.channel) : "채널 구분 없음"}</span>
                    </div>
                    <div className={`mt-0.5 break-keep break-words text-xs ${p.caption ? "" : "text-muted-foreground"}`}>{p.caption || "설명 없음"}</div>
                    <div className="mt-0.5 text-[11px] tabular-nums text-muted-foreground">
                      {[p.width && p.height ? `${p.width}×${p.height}` : null, p.bytes ? fmtBytes(p.bytes) : null].filter(Boolean).join(" · ")}
                    </div>
                  </div>
                  <div className="shrink-0 whitespace-nowrap">
                    <button type="button" onClick={() => openEdit(p)} disabled={locked} aria-label={`${name} 캡처 설명 수정`} title="설명·달·채널 수정" className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-50"><Pencil className="size-3.5" /></button>
                    <button type="button" onClick={() => remove(p)} disabled={locked} aria-label={`${name} 캡처 삭제`} title="캡처 삭제" className="ml-1 p-1 text-muted-foreground hover:text-danger disabled:opacity-50"><Trash2 className="size-3.5" /></button>
                  </div>
                </div>
                {editing === p.id && (
                  <form onSubmit={saveEdit} aria-label={`${name} 캡처 수정`} className="mt-3 rounded-2xl border border-accent/30 bg-accent-soft/20 p-4">
                    <div>
                      <label htmlFor={`${uid}-cap`} className={LABEL}>설명</label>
                      <input
                        id={`${uid}-cap`}
                        autoFocus
                        value={draft.caption}
                        onChange={(e) => setDraft((d) => ({ ...d, caption: e.target.value }))}
                        maxLength={MAX_PROOF_CAPTION}
                        placeholder="예: 샤오홍슈 노트 통계 — 9월 노출·조회"
                        className={`mt-1 ${INPUT}${bad("caption")}`}
                      />
                    </div>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor={`${uid}-mo`} className={LABEL}>달</label>
                        <select id={`${uid}-mo`} value={draft.month} onChange={(e) => setDraft((d) => ({ ...d, month: e.target.value }))} className={`mt-1 ${INPUT}${bad("month")}`}>
                          {monthOptions(draft.month)}
                        </select>
                      </div>
                      <div>
                        <label htmlFor={`${uid}-ch`} className={LABEL}>채널</label>
                        <select id={`${uid}-ch`} value={draft.channel} onChange={(e) => setDraft((d) => ({ ...d, channel: e.target.value }))} className={`mt-1 ${INPUT}${bad("channel")}`}>
                          {channelOptions(draft.channel)}
                        </select>
                      </div>
                    </div>
                    {editErr && <p role="alert" className="mt-3 text-sm text-danger">{editErr.text}</p>}
                    <div className="mt-4 flex justify-end gap-2">
                      <button type="button" onClick={() => { setEditing(null); setEditErr(null); }} disabled={pending} className="rounded-full border border-border bg-background px-4 py-2 text-xs font-medium hover:bg-muted disabled:opacity-50">
                        취소
                      </button>
                      <button type="submit" disabled={pending} className="btn-neon rounded-full px-5 py-2 text-xs font-bold disabled:opacity-50">
                        {pending ? "저장 중…" : "저장"}
                      </button>
                    </div>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
