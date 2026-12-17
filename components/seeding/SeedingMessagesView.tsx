"use client";

import { useEffect, useMemo, useState } from "react";
import type { AccountPatch, BoardPatch } from "@/app/dashboard/operator/seeding/actions";
import {
  COMMON_FIELDS, SEEDING_MESSAGES, SEEDING_STEPS, copyKey, defaultText, fillMessage, fromCustom,
  type CustomTemplate, type SeedingKind, type SeedingMessage,
} from "@/lib/seeding/messages";
import { callNameFrom } from "@/lib/seeding/import";
import type { SeedingAccount, SeedingBoard } from "@/lib/seeding/types";

type Fail = { ok: false; error: string };
type Actions = {
  updateAccount: (id: string, patch: AccountPatch) => Promise<{ ok: true; account: SeedingAccount } | Fail>;
  updateBoard: (id: string, patch: BoardPatch) => Promise<{ ok: true; board: Pick<SeedingBoard, "token" | "is_public" | "common" | "copies" | "templates"> } | Fail>;
};
const btn = "rounded-full border border-border bg-background px-3.5 py-1.5 text-sm font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50";
const solid = "rounded-full bg-foreground px-4 py-1.5 text-sm font-medium text-background hover:bg-foreground/90 disabled:cursor-not-allowed disabled:opacity-50";
const field = "mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-accent";
const label = "block text-xs font-medium text-muted-foreground";
const day = (s: string) => (/^\d{4}-\d\d-\d\d$/.test(s) ? `${Number(s.slice(5, 7))}월 ${Number(s.slice(8, 10))}일` : s);
const addDays = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const KIND_LABEL = { paid: "유료", trial: "체험", both: "공통" } as const;
const ACCOUNT_KEYS = ["이름", "제작비", "게시일", "발송일", "송장", "전용 링크", "표기 문구"];

function useCopy() {
  const [note, setNote] = useState("");
  const copy = async (text: string, blanks: string[]) => {
    try { await navigator.clipboard.writeText(text); setNote(blanks.length ? `복사했어요. 채울 곳: ${blanks.join(", ")}` : "복사했어요"); }
    catch { setNote("복사가 막혔어요. 직접 선택해 복사해 주세요"); }
  };
  return { note, copy };
}

export function SeedingMessagesView({ board: board0, accounts: accounts0, today, actions }: { board: SeedingBoard; accounts: SeedingAccount[]; today: string; actions: Actions }) {
  const [board, setBoard] = useState(board0);
  const [accounts, setAccounts] = useState(accounts0);
  const [tab, setTab] = useState<"offers" | "steps">("offers");
  const [status, setStatus] = useState<{ text: string; bad?: boolean }>({ text: "고친 내용은 자동으로 저장돼요" });
  useEffect(() => setAccounts(accounts0), [accounts0]);
  useEffect(() => setBoard(board0), [board0]);

  async function run<T extends { ok: true }>(work: () => Promise<T | Fail>) {
    setStatus({ text: "저장하는 중" });
    try {
      const r = await work();
      setStatus(r.ok ? { text: "저장됐어요" } : { text: r.error, bad: true });
      return r.ok ? r : null;
    } catch { setStatus({ text: "저장하지 못했어요. 연결을 확인하고 다시 해 주세요", bad: true }); return null; }
  }
  const saveAccount = async (id: string, patch: AccountPatch) => {
    const r = await run(() => actions.updateAccount(id, patch));
    if (r) setAccounts((l) => l.map((a) => (a.id === id ? r.account : a)));
    return !!r;
  };
  const saveBoard = async (patch: BoardPatch) => {
    const r = await run(() => actions.updateBoard(board.id, patch));
    if (r) setBoard((b) => ({ ...b, ...r.board, templates: Array.isArray(r.board.templates) ? r.board.templates : [] }));
    return !!r;
  };

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border">
        <div role="tablist" className="flex gap-5">
          {([["offers", `계정별 1차 문안 ${accounts.length}`], ["steps", "단계별 멘트"]] as const).map(([v, t]) => (
            <button key={v} role="tab" aria-selected={tab === v} onClick={() => setTab(v)}
              className={`-mb-px border-b-2 py-2.5 text-sm font-medium ${tab === v ? "border-accent text-foreground" : "border-transparent text-muted-foreground"}`}>{t}</button>
          ))}
        </div>
        <p role="status" className={`mb-2 ${status.bad ? "rounded-lg bg-warning-soft px-2.5 py-1 text-sm text-warning" : "text-xs text-muted-foreground"}`}>{status.text}</p>
      </div>
      {tab === "offers" ? <Offers accounts={accounts} today={today} save={saveAccount} /> : <Steps board={board} save={saveBoard} />}
    </div>
  );
}

function Offers({ accounts, today, save }: { accounts: SeedingAccount[]; today: string; save: (id: string, p: AccountPatch) => Promise<boolean> }) {
  const [show, setShow] = useState<"all" | "todo" | "sent">("todo");
  const [kind, setKind] = useState<"all" | SeedingKind>("all");
  const [q, setQ] = useState("");
  const isSent = (a: SeedingAccount) => !!a.sent["s1-offer"] || a.step > 0;
  const rows = useMemo(() => accounts.filter((a) =>
    (show === "all" || (show === "sent" ? isSent(a) : !isSent(a) && !a.hold)) &&
    (kind === "all" || (kind === "paid") === a.is_paid) &&
    (!q.trim() || `${a.handle} ${a.name}`.toLowerCase().includes(q.trim().toLowerCase()))), [accounts, show, kind, q]);
  const counts = { todo: accounts.filter((a) => !isSent(a) && !a.hold).length, sent: accounts.filter(isSent).length };
  return (
    <div className="py-5">
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-full bg-muted p-1" role="group" aria-label="보낸 여부">
          {([["todo", `보내기 전 ${counts.todo}`], ["sent", `보냄 ${counts.sent}`], ["all", "전체"]] as const).map(([v, t]) => (
            <button key={v} aria-pressed={show === v} onClick={() => setShow(v)} className={`rounded-full px-3.5 py-1 text-sm font-medium ${show === v ? "bg-background shadow-sm" : "text-muted-foreground"}`}>{t}</button>
          ))}
        </div>
        <select aria-label="협업 유형" value={kind} onChange={(e) => setKind(e.target.value as typeof kind)} className="rounded-full border border-border bg-background px-3 py-1.5 text-sm">
          <option value="all">유형 전체</option><option value="paid">유료 릴스</option><option value="trial">제품 체험</option>
        </select>
        <input type="search" aria-label="이름이나 계정 찾기" placeholder="이름이나 계정 찾기" value={q} onChange={(e) => setQ(e.target.value)} className="min-w-[200px] flex-1 rounded-full border border-border bg-background px-4 py-1.5 text-sm" />
      </div>
      <ul className="mt-4 grid gap-3">
        {rows.length === 0 && <li className="rounded-3xl bg-muted p-10 text-center text-sm text-muted-foreground">조건에 맞는 계정이 없어요</li>}
        {rows.map((a) => <OfferRow key={a.id} a={a} today={today} sent={isSent(a)} save={(p) => save(a.id, p)} />)}
      </ul>
    </div>
  );
}

function OfferRow({ a, today, sent, save }: { a: SeedingAccount; today: string; sent: boolean; save: (p: AccountPatch) => Promise<boolean> }) {
  const [v, setV] = useState(a.offer_text);
  useEffect(() => setV(a.offer_text), [a.offer_text]);
  const { note, copy } = useCopy();
  const call = callNameFrom(v, "");
  const warn = !v.trim() ? "문안이 비어 있어요" : !call ? "\"안녕하세요 ○○님,\"으로 시작하지 않아 부르는 이름을 찾지 못했어요" : /\{[^}]+\}/.test(v) ? "채우지 않은 중괄호가 있어요" : null;
  const on = a.sent["s1-offer"];
  return (
    <li className="glass-card rounded-3xl p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="min-w-0 text-sm"><b className="font-semibold">{a.name}</b> <a className="text-accent-ink underline-offset-4 hover:underline" href={`https://www.instagram.com/${a.handle}/`} target="_blank" rel="noreferrer">@{a.handle}</a> <span className="text-muted-foreground">{a.is_paid ? "유료" : "체험"}{a.contact && `, ${a.contact}`}</span></p>
        <span className={`rounded-full px-2.5 py-0.5 text-xs ${a.hold ? "bg-muted text-muted-foreground" : sent ? "bg-success-soft text-success" : "bg-accent-soft text-accent-ink"}`}>
          {a.hold ?? (sent ? (on && on !== "시트" ? `${day(on)} 보냄` : "보냄") : "보내기 전")}
        </span>
      </div>
      <textarea aria-label={`${a.name} 1차 제안 문안`} rows={4} value={v} onChange={(e) => setV(e.target.value)}
        onBlur={() => { if (v.trim() !== a.offer_text) void save({ offer_text: v, ...(call ? { call_name: call } : {}) }); }}
        className={`${field} leading-relaxed`} />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" className={solid} disabled={!v.trim()} onClick={() => copy(v, [])}>복사</button>
        {!sent && !a.hold && <button type="button" className={btn} onClick={() => void save({ sent: { id: "s1-offer", date: today }, next_contact: addDays(today, 3) })}>보냄으로 기록</button>}
        <span className="text-xs text-muted-foreground">{v.length}자</span>
        {warn && <span className="text-xs text-warning">{warn}</span>}
        <span role="status" className="text-xs text-muted-foreground">{note}</span>
      </div>
    </li>
  );
}

function Steps({ board, save }: { board: SeedingBoard; save: (p: BoardPatch) => Promise<boolean> }) {
  const [adding, setAdding] = useState<number | null>(null);
  const customs = board.templates.map(fromCustom);
  return (
    <div className="py-5">
      <details className="max-w-3xl rounded-2xl bg-muted px-4 py-3 text-sm">
        <summary className="cursor-pointer font-medium">중괄호로 쓸 수 있는 말</summary>
        <p className="mt-2 break-keep text-muted-foreground">계정마다 바뀌는 것: {ACCOUNT_KEYS.map((k) => `{${k}}`).join(" ")}</p>
        <p className="mt-1 break-keep text-muted-foreground">공통 정보에서 오는 것: {COMMON_FIELDS.map((f) => `{${f.key}}`).join(" ")}</p>
      </details>
      {SEEDING_STEPS.map((s, i) => {
        const list = [...SEEDING_MESSAGES.filter((m) => m.step === i), ...customs.filter((m) => m.step === i)];
        return (
          <section key={s} className="mt-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold"><span className="mr-1.5 text-accent-ink">{i + 1}</span>{s}</h2>
              <button type="button" className={btn} onClick={() => setAdding(adding === i ? null : i)}>{adding === i ? "닫기" : "이 단계에 멘트 추가"}</button>
            </div>
            {adding === i && <TemplateForm step={i} onCancel={() => setAdding(null)} onSave={async (t) => { if (await save({ template: { op: "upsert", value: t } })) setAdding(null); }} />}
            <div className="mt-3 grid max-w-3xl gap-4">
              {list.flatMap((m) => (m.paidText ? (["paid", "trial"] as const).map((k) => ({ m, k })) : [{ m, k: (m.kind === "both" ? "both" : m.kind) as SeedingKind | "both" }]))
                .map(({ m, k }) => <TemplateRow key={`${m.id}-${k}`} m={m} kind={k} board={board} save={save} />)}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function TemplateRow({ m, kind, board, save }: { m: SeedingMessage; kind: SeedingKind | "both"; board: SeedingBoard; save: (p: BoardPatch) => Promise<boolean> }) {
  const k: SeedingKind = kind === "trial" ? "trial" : "paid";
  const key = copyKey(m, k);
  const custom = m.custom ? board.templates.find((t) => t.id === m.id) : undefined;
  const changed = !m.custom && !!board.copies[key];
  const text = m.offer ? "" : custom?.text ?? (board.copies[key] || defaultText(m, k));
  const [edit, setEdit] = useState<string | null>(null);
  const { note, copy } = useCopy();
  const parts = fillMessage(text, board.common);
  const blanks = Array.from(new Set(parts.flatMap((p) => ("blank" in p ? [p.blank] : []))));
  return (
    <article className="glass-card rounded-3xl p-4">
      <p className="flex flex-wrap items-center gap-2 text-sm">
        <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{KIND_LABEL[kind]}</span>
        <b className="font-semibold">{m.when}</b>
        {m.hint && <span className="text-xs text-muted-foreground">{m.hint}</span>}
        {m.wait > 0 && <span className="text-xs text-muted-foreground">보낸 뒤 {(k === "paid" && m.paidWait) || m.wait}일 뒤 다시 연락</span>}
        {changed && <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent-ink">고친 멘트</span>}
        {m.custom && <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent-ink">새 멘트</span>}
      </p>
      {m.offer ? (
        <p className="mt-2 text-sm text-muted-foreground">계정마다 다른 문안을 써요. &quot;계정별 1차 문안&quot; 탭에서 고쳐 주세요.</p>
      ) : custom && edit === "meta" ? (
        <TemplateForm step={custom.step} initial={custom} onCancel={() => setEdit(null)} onSave={async (t) => { if (await save({ template: { op: "upsert", value: t } })) setEdit(null); }} />
      ) : edit !== null ? (
        <>
          <textarea aria-label={`${m.when} 멘트 고치기`} rows={9} value={edit} onChange={(e) => setEdit(e.target.value)} className={`${field} leading-relaxed`} autoFocus />
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className={solid} disabled={!edit.trim()} onClick={async () => {
              const ok = custom ? await save({ template: { op: "upsert", value: { ...custom, text: edit } } }) : await save({ copy: { key, value: edit } });
              if (ok) setEdit(null);
            }}>저장</button>
            <button type="button" className={btn} onClick={() => setEdit(null)}>취소</button>
          </div>
        </>
      ) : (
        <>
          <div className="mt-2 whitespace-pre-wrap break-keep rounded-2xl bg-muted px-4 py-3 text-sm leading-relaxed [overflow-wrap:anywhere]">
            {parts.map((p, i) => ("blank" in p ? <mark key={i} className="rounded bg-accent-soft px-1 font-medium text-accent-ink">{p.blank}</mark> : p.text))}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button type="button" className={btn} onClick={() => copy(parts.map((p) => ("blank" in p ? `[${p.blank}]` : p.text)).join(""), blanks)}>복사</button>
            <button type="button" className={btn} onClick={() => setEdit(text)}>내용 고치기</button>
            {custom && <button type="button" className={btn} onClick={() => setEdit("meta")}>단계와 상황 고치기</button>}
            {changed && <button type="button" className="text-xs text-muted-foreground underline underline-offset-4" onClick={() => void save({ copy: { key, value: "" } })}>처음 멘트로 되돌리기</button>}
            {custom && <button type="button" className="text-xs text-muted-foreground underline underline-offset-4" onClick={() => void save({ template: { op: "delete", id: custom.id } })}>이 멘트 지우기</button>}
            <span role="status" className="text-xs text-muted-foreground">{note}</span>
          </div>
        </>
      )}
    </article>
  );
}

function TemplateForm({ step, initial, onSave, onCancel }: { step: number; initial?: CustomTemplate; onSave: (t: CustomTemplate) => Promise<void>; onCancel: () => void }) {
  const [t, setT] = useState<CustomTemplate>(initial ?? { id: `c-${Math.random().toString(36).slice(2, 12)}`, step, kind: "both", when: "", hint: "", wait: 0, text: "" });
  const [pending, setPending] = useState(false);
  const set = <K extends keyof CustomTemplate>(k: K, v: CustomTemplate[K]) => setT((x) => ({ ...x, [k]: v }));
  return (
    <form className="glass-card mt-3 grid max-w-3xl gap-3 rounded-3xl p-4 sm:grid-cols-2" onSubmit={async (e) => { e.preventDefault(); setPending(true); await onSave(t); setPending(false); }}>
      <label className={label}>단계<select className={field} value={t.step} onChange={(e) => set("step", Number(e.target.value))}>{SEEDING_STEPS.map((s, i) => <option key={s} value={i}>{i + 1}. {s}</option>)}</select></label>
      <label className={label}>유형<select className={field} value={t.kind} onChange={(e) => set("kind", e.target.value as CustomTemplate["kind"])}><option value="both">공통</option><option value="paid">유료 릴스</option><option value="trial">제품 체험</option></select></label>
      <label className={label}>언제 보내나요<input required maxLength={60} className={field} value={t.when} onChange={(e) => set("when", e.target.value)} placeholder="예: 촬영 일정을 미룰 때" /></label>
      <label className={label}>메모 (선택)<input maxLength={60} className={field} value={t.hint} onChange={(e) => set("hint", e.target.value)} placeholder="예: 한 번만 보냅니다" /></label>
      <label className={label}>보낸 뒤 다시 연락할 날 (일)<input type="number" min={0} max={60} className={field} value={t.wait} onChange={(e) => set("wait", Math.max(0, Math.min(60, Number(e.target.value) || 0)))} /></label>
      <label className={`${label} sm:col-span-2`}>멘트<textarea required rows={6} className={`${field} leading-relaxed`} value={t.text} onChange={(e) => set("text", e.target.value)} placeholder="{이름}님, ..." /></label>
      <div className="flex gap-2 sm:col-span-2">
        <button className={solid} disabled={pending || !t.when.trim() || !t.text.trim()}>{initial ? "저장" : "추가하기"}</button>
        <button type="button" className={btn} onClick={onCancel}>취소</button>
      </div>
    </form>
  );
}
