"use client";

import { Fragment, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, ExternalLink, FileSpreadsheet, Link2, Loader2, Pencil, Plus, Trash2, Upload } from "lucide-react";
import type { ReviewImportRow } from "@/lib/review-report-import";
import { CHANNEL_LABEL, channelLabel, detectChannel, hostOf } from "@/lib/review-channels";
import { countryLabel } from "@/lib/review-countries";
import { cleanRowInput, emptyRowInput, rowToInput, type ReportRowInput } from "@/lib/review-report-row";
import { cleanMonthInput, emptyMonthInput, MONTH_METRICS, monthKey, monthToInput, type ReportMonthInput } from "@/lib/review-report-month";
import { manualTotals } from "@/lib/review-report-stats";
import {
  addReviewReportRow,
  createReviewReport,
  deleteReviewReport,
  deleteReviewReportMonth,
  deleteReviewReportRow,
  previewReviewReport,
  replaceReviewReportRows,
  saveReviewReportMonth,
  setReviewReportPublic,
  updateReviewReport,
  updateReviewReportRow,
  type ReviewReportInput,
} from "@/app/dashboard/reports/actions";
import { ReportRowForm } from "./ReportRowForm";
import { ReportMonthForm } from "./ReportMonthForm";
import { ReportProofs, type ExistingProof } from "./ReportProofs";
import { prefillFromCampaign, type CampaignOption } from "@/app/dashboard/reports/campaign-options";

export type ExistingRow = {
  id: string;
  seq: number;
  channel: string;
  creator_name: string | null;
  creator_url: string | null;
  post_url: string;
  posted_at: string | null;
  followers: number | null;
  likes: number | null;
  comments: number | null;
  views: number | null;
  impressions: number | null;
  saves: number | null;
  shares: number | null;
  note: string | null;
  country: string | null;
};

/** 월별 운영 지표 한 줄 — month 는 그 달의 1일(YYYY-MM-01) */
export type ExistingMonth = {
  id: string;
  month: string;
  channel: string;
  ad_spend: number | null;
  visits: number | null;
  store_clicks: number | null;
  bookings: number | null;
};

type Preview = { sheets: string[]; sheet: string; mode: "header" | "links"; rows: ReviewImportRow[] };

const INPUT = "w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent";
const LABEL = "block text-xs font-medium text-muted-foreground";
const fmt = (n: number | null) => (n == null ? "—" : n >= 10000 ? `${(n / 10000).toFixed(1).replace(/\.0$/, "")}만` : n.toLocaleString());
type MetricFields = { likes: number | null; comments: number | null; saves: number | null; shares: number | null; impressions: number | null; views: number | null };
const joinMetrics = (parts: (string | null)[]) => parts.filter(Boolean).join(" · ");
/** 표의 '반응 · 노출' 칸 — 값이 든 수치만, 반응(좋아요·댓글·저장·공유)과 노출·조회를 두 줄로 나눠 보여준다 */
function MetricCell({ r }: { r: MetricFields }) {
  const reaction = joinMetrics([
    r.likes != null ? `♥ ${fmt(r.likes)}` : null,
    r.comments != null ? `💬 ${fmt(r.comments)}` : null,
    r.saves != null ? `저장 ${fmt(r.saves)}` : null,
    r.shares != null ? `공유 ${fmt(r.shares)}` : null,
  ]);
  const exposure = joinMetrics([
    r.impressions != null ? `노출 ${fmt(r.impressions)}` : null,
    r.views != null ? `조회 ${fmt(r.views)}` : null,
  ]);
  if (!reaction && !exposure) return <span className="text-muted-foreground">미측정</span>;
  return (
    <>
      {reaction && <span className="block whitespace-nowrap">{reaction}</span>}
      {exposure && <span className="block whitespace-nowrap text-muted-foreground">{exposure}</span>}
    </>
  );
}
/** 선택 숫자 입력 — 쉼표·공백·'원' 을 떼고 숫자로. 빈칸은 null(미측정) */
const numOrNull = (s: string) => {
  const v = s.replace(/[,\s원]/g, "");
  return v === "" ? null : Number(v);
};
const numText = (n: number | null) => (n == null ? "" : n.toLocaleString("ko-KR"));
/** 'YYYY-MM' 에 달 수를 더한다 */
const shiftMonth = (ym: string, delta: number) => {
  const t = Number(ym.slice(0, 4)) * 12 + (Number(ym.slice(5, 7)) - 1) + delta;
  return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, "0")}`;
};
const thisMonth = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};
const monthName = (ym: string) => `${ym.slice(0, 4)}년 ${Number(ym.slice(5, 7))}월`;
const shortChannel = (ch: string) => channelLabel(ch).replace(/\s*\(.*\)$/, "");
const TEMPLATE_CSV = "﻿이름,국가,채널,리뷰 링크,팔로워,노출,조회수,좋아요,댓글,저장,공유,게시일,비고\n김하늘,한국,인스타그램,https://www.instagram.com/p/XXXX/,12000,18500,9200,350,24,41,12,2026-10-21,릴스\n王小美,중국,샤오홍슈,https://www.xiaohongshu.com/explore/XXXX,25000,,,1200,86,430,,2026-10-22,노트 (노출·조회·공유는 확인 못 함 → 빈칸)\n";

/**
 * 결과 보고서 편집기 — 만들기(create)·편집(edit) 공용.
 * 엑셀 미리보기 → 생성/행 교체는 서버 액션, 공유 링크는 /r/<token>.
 */
export function ReviewReportEditor({
  mode,
  reportId,
  token,
  isPublic: initialPublic = true,
  justCreated = false,
  siteUrl,
  campaigns,
  initial,
  existingRows = [],
  existingMonths = [],
  existingProofs = [],
}: {
  mode: "create" | "edit";
  reportId?: string;
  token?: string;
  isPublic?: boolean;
  justCreated?: boolean;
  siteUrl: string;
  campaigns: CampaignOption[];
  initial: ReviewReportInput;
  existingRows?: ExistingRow[];
  existingMonths?: ExistingMonth[];
  /** 증빙 자료(플랫폼 통계 캡처) — 편집 화면에서만 */
  existingProofs?: ExistingProof[];
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    title: initial.title,
    business_name: initial.business_name,
    campaign_id: initial.campaign_id ?? "",
    period_start: initial.period_start ?? "",
    period_end: initial.period_end ?? "",
    recruit: initial.recruit_count == null ? "" : String(initial.recruit_count),
    memo: initial.memo ?? "",
    ad_spend: numText(initial.ad_spend),
    store_clicks: numText(initial.store_clicks),
    bookings: numText(initial.bookings),
  });
  const [preview, setPreview] = useState<Preview | null>(null);
  const [isPublic, setIsPublic] = useState(initialPublic);
  const [copied, setCopied] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  /** 행 직접 수정·추가 — 고치는 행의 id, 새 행이면 "new" */
  const [editing, setEditing] = useState<string | null>(null);
  const [rowErr, setRowErr] = useState<{ text: string; field: keyof ReportRowInput | null } | null>(null);
  /** 월별 운영 지표 — 고치는 줄의 id, 새 줄이면 "new" */
  const [monthEditing, setMonthEditing] = useState<string | null>(null);
  const [monthErr, setMonthErr] = useState<{ text: string; field: keyof ReportMonthInput | null } | null>(null);
  const [pending, startTransition] = useTransition();

  const url = token ? `${siteUrl}/r/${token}` : null;
  const validRows = preview ? preview.rows.filter((r) => r.errors.length === 0) : [];
  const previewHasCountry = preview ? preview.rows.some((r) => r.country) : false;
  const existingHasCountry = existingRows.some((r) => r.country);
  const invalid = preview ? preview.rows.length - validRows.length : 0;
  const editingRow = editing && editing !== "new" ? existingRows.find((r) => r.id === editing) ?? null : null;
  const editingMonth = monthEditing && monthEditing !== "new" ? existingMonths.find((m) => m.id === monthEditing) ?? null : null;
  // 최근 달이 위로
  const monthList = [...existingMonths].sort((a, b) => b.month.localeCompare(a.month) || a.channel.localeCompare(b.channel));
  // 보고서 화면과 같은 기준으로 채널을 읽는다('기타'로 저장된 행은 링크로 다시 판별)
  const reportChannelKeys = [...new Set(existingRows.map((r) => (r.channel === "other" || !r.channel ? detectChannel(r.post_url) : r.channel)))].filter((ch) => ch !== "other");
  const monthTotals = manualTotals(existingMonths);
  // 보고서 정보에 적은 전체 값과 월별 합계가 둘 다 있고 서로 다르면 알려준다(보고서는 전체 값을 쓴다)
  const totalMismatch = ([["ad_spend", "광고비", "원"], ["store_clicks", "매장 클릭", "회"], ["bookings", "예약", "건"]] as const)
    .filter(([key]) => initial[key] != null && monthTotals[key] != null && initial[key] !== monthTotals[key])
    .map(([key, label, unit]) => `${label} — 보고서 정보 ${numText(initial[key])}${unit} · 월별 합계 ${numText(monthTotals[key])}${unit}`);

  function toInput(): ReviewReportInput {
    return {
      title: form.title,
      business_name: form.business_name,
      campaign_id: form.campaign_id || null,
      period_start: form.period_start || null,
      period_end: form.period_end || null,
      recruit_count: form.recruit.trim() === "" ? null : Number(form.recruit),
      memo: form.memo || null,
      ad_spend: numOrNull(form.ad_spend),
      store_clicks: numOrNull(form.store_clicks),
      bookings: numOrNull(form.bookings),
    };
  }
  function pickCampaign(id: string) {
    const c = campaigns.find((x) => x.id === id);
    if (!c) { setForm((f) => ({ ...f, campaign_id: "" })); return; }
    const p = prefillFromCampaign(c);
    setForm((f) => ({
      ...f,
      campaign_id: c.id,
      title: f.title.trim() ? f.title : p.title,
      business_name: f.business_name.trim() ? f.business_name : p.business_name,
      period_start: f.period_start || p.period_start || "",
      period_end: f.period_end || p.period_end || "",
      recruit: f.recruit || (p.recruit_count == null ? "" : String(p.recruit_count)),
    }));
  }
  function runPreview(sheet?: string) {
    const f = fileRef.current?.files?.[0];
    if (!f) { setMsg({ kind: "err", text: "엑셀(.xlsx) 또는 CSV 파일을 선택해주세요." }); return; }
    const fd = new FormData();
    fd.set("file", f);
    setMsg(null);
    startTransition(async () => {
      const r = await previewReviewReport(fd, sheet);
      if (!r.ok) { setMsg({ kind: "err", text: r.error }); setPreview(null); return; }
      setPreview({ sheets: r.sheets, sheet: r.sheet, mode: r.mode, rows: r.rows });
      if (!form.business_name && !form.title && r.rows[0]) setForm((x) => ({ ...x, title: `${channelLabel(r.rows[0].channel)} 체험단 결과 보고서` }));
    });
  }
  function create() {
    if (!preview) { setMsg({ kind: "err", text: "리뷰 링크가 든 엑셀을 먼저 올려 미리보기를 확인해주세요." }); return; }
    setMsg(null);
    startTransition(async () => {
      const r = await createReviewReport(toInput(), preview.rows);
      if (!r.ok) { setMsg({ kind: "err", text: r.error }); return; }
      router.push(`/dashboard/reports/${r.id}?created=1`);
    });
  }
  function save() {
    if (!reportId) return;
    setMsg(null);
    startTransition(async () => {
      const r = await updateReviewReport(reportId, toInput());
      setMsg(r.ok ? { kind: "ok", text: "저장했어요. 보고서 페이지에 바로 반영됩니다." } : { kind: "err", text: r.error });
      if (r.ok) router.refresh();
    });
  }
  function replaceRows() {
    if (!reportId || !preview) return;
    setMsg(null);
    startTransition(async () => {
      const r = await replaceReviewReportRows(reportId, preview.rows);
      if (!r.ok) { setMsg({ kind: "err", text: r.error }); return; }
      setMsg({ kind: "ok", text: `${r.count}행으로 교체했어요.` });
      setPreview(null);
      if (fileRef.current) fileRef.current.value = "";
      router.refresh();
    });
  }
  function removeRow(id: string) {
    if (!reportId) return;
    // 연필 바로 옆이라 잘못 누르기 쉽다 — 지우면 입력한 수치도 함께 사라지므로 한 번 묻는다
    const row = existingRows.find((r) => r.id === id);
    if (!window.confirm(`#${row?.seq ?? ""} ${row?.creator_name ?? ""} 행을 삭제할까요? 입력한 수치도 함께 지워집니다.`.replace(/\s+/g, " "))) return;
    startTransition(async () => {
      const r = await deleteReviewReportRow(reportId, id);
      if (!r.ok) setMsg({ kind: "err", text: r.error });
      else {
        if (editing === id) setEditing(null);
        router.refresh();
      }
    });
  }
  function openRowForm(target: string) {
    setRowErr(null);
    setMsg(null);
    setEditing(target);
  }
  function saveRow(input: ReportRowInput) {
    if (!reportId || !editing) return;
    const target = editing;
    // 서버와 같은 규칙으로 먼저 검사해, 틀린 칸을 바로 알려준다(서버 액션도 다시 검사한다)
    const pre = cleanRowInput(input);
    if (!pre.ok) { setRowErr({ text: pre.error, field: pre.field }); return; }
    setRowErr(null);
    startTransition(async () => {
      const r = target === "new" ? await addReviewReportRow(reportId, input) : await updateReviewReportRow(reportId, target, input);
      if (!r.ok) { setRowErr({ text: r.error, field: "field" in r && r.field ? r.field : null }); return; }
      setEditing(null);
      setMsg({ kind: "ok", text: target === "new" ? "게시물을 추가했어요. 보고서 페이지에 바로 반영됩니다." : "수치를 고쳤어요. 보고서 페이지에 바로 반영됩니다." });
      router.refresh();
    });
  }
  /** 고를 수 있는 달 — 게시일·진행 기간·이미 적은 달·이번 달을 모두 덮고, 적어도 최근 12개월. 폼을 열 때만 계산한다 */
  function monthChoices(): string[] {
    const cur = thisMonth();
    const seen = [cur, ...existingRows.map((r) => monthKey(r.posted_at)), monthKey(form.period_start), monthKey(form.period_end), ...existingMonths.map((m) => monthKey(m.month))]
      .filter((m): m is string => !!m)
      .sort();
    const hi = seen[seen.length - 1];
    const lo = [seen[0], shiftMonth(cur, -11)].sort()[0];
    const out: string[] = [];
    for (let m = hi; m >= lo && out.length < 60; m = shiftMonth(m, -1)) out.push(m);
    return out;
  }
  /** 새 줄의 기본 달 — 게시물이 있는 가장 최근 달, 없으면 이번 달 */
  function defaultMonth(): string {
    const posted = existingRows.map((r) => monthKey(r.posted_at)).filter((m): m is string => !!m).sort();
    return posted[posted.length - 1] ?? thisMonth();
  }
  function openMonthForm(target: string) {
    setMonthErr(null);
    setMsg(null);
    setMonthEditing(target);
  }
  function saveMonth(input: ReportMonthInput) {
    if (!reportId || !monthEditing) return;
    const target = monthEditing;
    // 서버와 같은 규칙으로 먼저 검사한다(서버 액션도 다시 검사한다)
    const pre = cleanMonthInput(input);
    if (!pre.ok) { setMonthErr({ text: pre.error, field: pre.field }); return; }
    setMonthErr(null);
    startTransition(async () => {
      const r = await saveReviewReportMonth(reportId, target === "new" ? null : target, input);
      if (!r.ok) { setMonthErr({ text: r.error, field: "field" in r && r.field ? r.field : null }); return; }
      setMonthEditing(null);
      setMsg({ kind: "ok", text: target === "new" ? "월별 값을 추가했어요. 보고서 페이지에 바로 반영됩니다." : "월별 값을 고쳤어요. 보고서 페이지에 바로 반영됩니다." });
      router.refresh();
    });
  }
  function removeMonth(id: string) {
    if (!reportId) return;
    const m = existingMonths.find((x) => x.id === id);
    if (!window.confirm(`${m ? `${monthName(m.month)} ${m.channel ? shortChannel(m.channel) : "채널 구분 없음"}` : "이"} 줄을 삭제할까요?`)) return;
    startTransition(async () => {
      const r = await deleteReviewReportMonth(reportId, id);
      if (!r.ok) setMsg({ kind: "err", text: r.error });
      else {
        if (monthEditing === id) setMonthEditing(null);
        router.refresh();
      }
    });
  }
  function togglePublic(on: boolean) {
    if (!reportId) return;
    setIsPublic(on);
    startTransition(async () => {
      const r = await setReviewReportPublic(reportId, on);
      if (!r.ok) { setIsPublic(!on); setMsg({ kind: "err", text: r.error }); }
    });
  }
  function remove() {
    if (!reportId) return;
    if (!window.confirm("이 보고서를 삭제할까요? 공유한 링크도 더 이상 열리지 않습니다.")) return;
    startTransition(async () => {
      const r = await deleteReviewReport(reportId);
      if (!r.ok) { setMsg({ kind: "err", text: r.error }); return; }
      router.push("/dashboard/reports");
      router.refresh();
    });
  }
  async function copy() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setMsg({ kind: "err", text: "복사하지 못했어요. 링크를 직접 선택해 복사해주세요." });
    }
  }

  const uploadCard = (
    <section className="rounded-3xl glass-card p-6">
      <div className="flex items-start gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-accent-soft">
          <FileSpreadsheet className="size-5 text-accent-ink" />
        </div>
        <div>
          <h2 className="text-lg font-semibold tracking-tight">{mode === "create" ? "리뷰 링크 엑셀" : "리뷰 링크 교체"}</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            리뷰(게시물) 링크가 든 시트를 올리세요. 열 이름이 있으면 이름·국가·채널·게시일과 팔로워·노출·조회·좋아요·댓글·저장·공유 수치까지 읽고, 없으면 링크만으로도 만듭니다.
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-muted/40 px-4 py-3">
        <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" className="text-xs" aria-label="엑셀 파일" onChange={() => { setPreview(null); setMsg(null); }} />
        <button type="button" onClick={() => runPreview()} disabled={pending} className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-xs font-medium hover:bg-muted disabled:opacity-50">
          {pending ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />} 미리보기
        </button>
        <a href={`data:text/csv;charset=utf-8,${encodeURIComponent(TEMPLATE_CSV)}`} download="루비AI-결과보고서-템플릿.csv" className="text-[11px] text-muted-foreground underline underline-offset-2">
          템플릿 CSV 받기
        </a>
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">
        열 이름 자동 인식: 이름 · 국가 · 채널 · 리뷰 링크(URL) · 계정 링크 · 팔로워 · 노출 · 조회수 · 좋아요 · 댓글 · 저장 · 공유 · 게시일 · 비고 (한/중/영 표기 모두 가능, 최대 500행). 확인하지 못한 수치는 0 을 넣지 말고 비워 두세요 — 보고서에 미측정으로 표시됩니다. 국가는 한국·일본·중국·Japan·韩国 같은 표기를 깃발로 바꿔 보여줍니다.
      </p>

      {preview && (
        <div className="mt-4 rounded-2xl border border-border p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              {preview.sheets.length > 1 ? (
                <>
                  <span className="text-muted-foreground">시트</span>
                  <select value={preview.sheet} onChange={(e) => runPreview(e.target.value)} aria-label="시트 선택" className="rounded-xl border border-border bg-background px-3 py-1.5 text-sm">
                    {preview.sheets.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </>
              ) : (
                <span className="font-medium">{preview.sheet}</span>
              )}
              <span className="text-muted-foreground">
                · {validRows.length}행{invalid ? ` (링크 없는 ${invalid}행 제외)` : ""}
                {preview.mode === "links" ? " · 열 이름 없이 링크만 읽음" : ""}
              </span>
            </div>
            {mode === "edit" && (
              <button type="button" onClick={replaceRows} disabled={pending || validRows.length === 0} className="btn-neon rounded-full px-4 py-2 text-xs font-bold disabled:opacity-50">
                {pending ? "교체 중…" : `기존 ${existingRows.length}행 → ${validRows.length}행으로 교체`}
              </button>
            )}
          </div>
          <div className="mt-3 max-h-72 overflow-auto text-xs">
            <table className="w-full min-w-[720px]">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                  <th className="pb-1 pr-3">#</th>{previewHasCountry && <th className="pb-1 pr-3">국가</th>}<th className="pb-1 pr-3">채널</th><th className="pb-1 pr-3">크리에이터</th><th className="pb-1 pr-3">리뷰 링크</th><th className="pb-1 pr-3">팔로워</th><th className="pb-1 pr-3">반응 · 노출</th><th className="pb-1 pr-3">게시일</th><th className="pb-1">비고</th>
                </tr>
              </thead>
              <tbody>
                {preview.rows.map((r, i) => (
                  <tr key={`${r.seq}-${i}`} className={`border-t border-border/60 ${r.errors.length ? "text-danger" : ""}`}>
                    <td className="py-1 pr-3 tabular-nums">{r.seq}</td>
                    {previewHasCountry && <td className="py-1 pr-3 whitespace-nowrap">{countryLabel(r.country) || "—"}</td>}
                    <td className="py-1 pr-3 whitespace-nowrap">{channelLabel(r.channel)}</td>
                    <td className="py-1 pr-3 max-w-[160px] truncate">{r.creator_name ?? (r.creator_url ? hostOf(r.creator_url) : "—")}</td>
                    <td className="py-1 pr-3 max-w-[220px] truncate" title={r.post_url ?? ""}>{r.post_url ? r.post_url.replace(/^https?:\/\//, "") : r.errors.join(", ")}</td>
                    <td className="py-1 pr-3 tabular-nums">{fmt(r.followers)}</td>
                    <td className="py-1 pr-3 tabular-nums"><MetricCell r={r} /></td>
                    <td className="py-1 pr-3 tabular-nums whitespace-nowrap">{r.posted_at ?? "—"}</td>
                    <td className="py-1 max-w-[180px] truncate">{r.note ?? ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );

  const formCard = (
    <section className="rounded-3xl glass-card p-6">
      <h2 className="text-lg font-semibold tracking-tight">보고서 정보</h2>
      <p className="mt-0.5 text-sm text-muted-foreground">보고서 상단에 실리는 내용입니다. 캠페인을 연결하면 제목·상호·기간을 채워 둡니다.</p>
      <div className="mt-5 grid gap-4">
        <div>
          <label htmlFor="rr-campaign" className={LABEL}>캠페인 연결 (선택)</label>
          <select id="rr-campaign" value={form.campaign_id} onChange={(e) => pickCampaign(e.target.value)} className={`mt-1 ${INPUT}`}>
            <option value="">연결 안 함 — 루비 밖에서 진행한 체험단</option>
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>{c.title} · {c.business_name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="rr-title" className={LABEL}>보고서 제목 <span className="text-accent-ink">*</span></label>
          <input id="rr-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} maxLength={120} placeholder="예: 명동 미쓰족발 샤오홍슈 체험단 결과" className={`mt-1 ${INPUT}`} />
        </div>
        <div>
          <label htmlFor="rr-biz" className={LABEL}>브랜드 · 매장</label>
          <input id="rr-biz" value={form.business_name} onChange={(e) => setForm({ ...form, business_name: e.target.value })} maxLength={120} placeholder="예: 미쓰족발 명동점" className={`mt-1 ${INPUT}`} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="rr-start" className={LABEL}>진행 시작일</label>
            <input id="rr-start" type="date" value={form.period_start} onChange={(e) => setForm({ ...form, period_start: e.target.value })} className={`mt-1 ${INPUT}`} />
          </div>
          <div>
            <label htmlFor="rr-end" className={LABEL}>진행 종료일</label>
            <input id="rr-end" type="date" value={form.period_end} onChange={(e) => setForm({ ...form, period_end: e.target.value })} className={`mt-1 ${INPUT}`} />
          </div>
        </div>
        <div>
          <label htmlFor="rr-recruit" className={LABEL}>모집 인원 (선택)</label>
          <input id="rr-recruit" type="number" min={0} max={100000} inputMode="numeric" value={form.recruit} onChange={(e) => setForm({ ...form, recruit: e.target.value })} placeholder="참여율 계산에 씁니다" className={`mt-1 ${INPUT}`} />
        </div>
        <div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="rr-spend" className={LABEL}>광고비 (원)</label>
              <input id="rr-spend" inputMode="numeric" value={form.ad_spend} onChange={(e) => setForm({ ...form, ad_spend: e.target.value })} placeholder="예: 4,400,000" className={`mt-1 ${INPUT}`} />
            </div>
            <div>
              <label htmlFor="rr-clicks" className={LABEL}>매장 클릭</label>
              <input id="rr-clicks" inputMode="numeric" value={form.store_clicks} onChange={(e) => setForm({ ...form, store_clicks: e.target.value })} placeholder="미측정" className={`mt-1 ${INPUT}`} />
            </div>
            <div>
              <label htmlFor="rr-bookings" className={LABEL}>예약</label>
              <input id="rr-bookings" inputMode="numeric" value={form.bookings} onChange={(e) => setForm({ ...form, bookings: e.target.value })} placeholder="미측정" className={`mt-1 ${INPUT}`} />
            </div>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
            선택 입력 — 광고비를 넣으면 보고서에 게시·반응 1건당 비용이 계산됩니다. 매장 클릭·예약은 플랫폼 매장 통계에서 옮겨 적고, 확인하지 못했으면 비워 두세요(보고서에 미측정으로 표시).
            {mode === "edit" ? " 달마다 나눠 적으려면 아래 ‘월별 운영 지표’를 쓰세요 — 여기를 비워 두면 월별 합계가 보고서에 쓰입니다." : " 달마다 나눠 적는 칸은 보고서를 만든 뒤 편집 화면에 있습니다."}
          </p>
        </div>
        <div>
          <label htmlFor="rr-memo" className={LABEL}>운영 요약 (선택, 보고서 상단에 표시)</label>
          <textarea id="rr-memo" value={form.memo} onChange={(e) => setForm({ ...form, memo: e.target.value })} maxLength={1000} rows={4} placeholder="예: 10월 3주 방문 체험 진행, 샤오홍슈 노출 중심. 좋아요 상위 노트 3건은 매장 계정에 리포스트 완료." className={`mt-1 ${INPUT} resize-y`} />
        </div>
      </div>
      {mode === "edit" && (
        <div className="mt-5 flex justify-end">
          <button type="button" onClick={save} disabled={pending || !form.title.trim()} className="btn-neon rounded-full px-5 py-2 text-xs font-bold disabled:opacity-50">
            {pending ? "저장 중…" : "저장"}
          </button>
        </div>
      )}
    </section>
  );

  const monthsCard = mode === "edit" && (
    <section className="rounded-3xl glass-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-2">
          <h2 className="text-lg font-semibold tracking-tight">월별 운영 지표</h2>
          <span className="text-xs text-muted-foreground">{existingMonths.length}줄</span>
        </div>
        <button type="button" onClick={() => openMonthForm("new")} disabled={pending || monthEditing === "new"} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-xs font-medium hover:bg-muted disabled:opacity-50">
          <Plus className="size-3.5" /> 달 추가
        </button>
      </div>
      <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
        광고비·체험단 방문·매장 클릭·예약을 달마다, 채널마다 적어 두면 보고서에 채널별 월별 성과 표로 실립니다. 게시물 수치(노출·조회·좋아요 등)는 게시일로 자동으로 나뉩니다.
      </p>
      {monthEditing && (monthEditing === "new" || editingMonth) && (
        <ReportMonthForm
          key={monthEditing}
          heading={editingMonth ? `${monthName(editingMonth.month)} ${editingMonth.channel ? shortChannel(editingMonth.channel) : "채널 구분 없음"} 수정` : "달 추가"}
          initial={editingMonth ? monthToInput(editingMonth) : emptyMonthInput(defaultMonth())}
          months={monthChoices()}
          reportChannels={reportChannelKeys.map((key) => ({ key, label: channelLabel(key) }))}
          otherChannels={Object.entries(CHANNEL_LABEL).filter(([key]) => key !== "other" && !reportChannelKeys.includes(key)).map(([key, label]) => ({ key, label }))}
          submitLabel={editingMonth ? "저장" : "추가"}
          pending={pending}
          error={monthErr?.text ?? null}
          errorField={monthErr?.field ?? null}
          onSubmit={saveMonth}
          onCancel={() => { setMonthEditing(null); setMonthErr(null); }}
        />
      )}
      {totalMismatch.length > 0 && (
        <div className="mt-4 rounded-2xl bg-muted/60 px-4 py-3 text-[11px] leading-relaxed text-muted-foreground">
          <p className="font-medium text-foreground">보고서 정보에 적은 값과 월별 합계가 다릅니다.</p>
          {totalMismatch.map((line) => <p key={line} className="tabular-nums">{line}</p>)}
          <p>보고서의 합계와 광고비 효율은 보고서 정보의 값을 따릅니다. 월별 합계를 쓰려면 보고서 정보의 그 칸을 비우고 저장하세요.</p>
        </div>
      )}
      {monthList.length === 0 ? (
        !monthEditing && <p className="mt-4 text-sm text-muted-foreground">아직 적은 달이 없습니다. 달 추가로 한 달씩 넣어주세요.</p>
      ) : (
        <ul className="mt-4 divide-y divide-border/60">
          {monthList.map((m) => {
            const parts = MONTH_METRICS.filter(([key]) => m[key] != null).map(([key, label, unit]) => `${label} ${numText(m[key])}${unit}`);
            const name = `${monthName(m.month)} ${m.channel ? shortChannel(m.channel) : "채널 구분 없음"}`;
            return (
              <li
                key={m.id}
                // 줄 어디를 눌러도 수정 폼이 열린다. 폼이 이미 열려 있으면 줄 누르기로는 바꾸지 않는다(연필은 바꾼다)
                onClick={(e) => { if (pending || monthEditing || (e.target as HTMLElement).closest("button")) return; openMonthForm(m.id); }}
                className={`flex items-start justify-between gap-3 py-2.5 ${monthEditing === m.id ? "bg-accent-soft/30" : monthEditing ? "" : "cursor-pointer hover:bg-muted/40"}`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium">
                    {monthName(m.month)} <span className="font-normal text-muted-foreground">· {m.channel ? shortChannel(m.channel) : "채널 구분 없음"}</span>
                  </div>
                  <div className="mt-0.5 text-xs tabular-nums text-muted-foreground">
                    {parts.map((part, i) => <Fragment key={part}>{i > 0 ? " · " : ""}<span className="whitespace-nowrap">{part}</span></Fragment>)}
                  </div>
                </div>
                <div className="shrink-0 whitespace-nowrap">
                  <button type="button" onClick={() => openMonthForm(m.id)} disabled={pending} aria-label={`${name} 수정`} title="값 수정" className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-50"><Pencil className="size-3.5" /></button>
                  <button type="button" onClick={() => removeMonth(m.id)} disabled={pending} aria-label={`${name} 삭제`} title="줄 삭제" className="ml-1 p-1 text-muted-foreground hover:text-danger disabled:opacity-50"><Trash2 className="size-3.5" /></button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );

  const proofsCard = mode === "edit" && reportId && (
    <ReportProofs
      reportId={reportId}
      proofs={existingProofs}
      months={monthChoices()}
      reportChannels={reportChannelKeys.map((key) => ({ key, label: channelLabel(key) }))}
      otherChannels={Object.entries(CHANNEL_LABEL).filter(([key]) => key !== "other" && !reportChannelKeys.includes(key)).map(([key, label]) => ({ key, label }))}
    />
  );

  return (
    <div className="mt-8 space-y-6">
      {mode === "edit" && url && (
        <section className={`rounded-3xl p-6 ${justCreated ? "border border-accent/30 bg-accent-soft/30" : "glass-card"}`}>
          {justCreated && <div className="text-[11px] font-semibold uppercase tracking-wider text-accent-ink">보고서가 만들어졌어요</div>}
          <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-sm font-semibold"><Link2 className="size-4" /> 공유 링크</div>
              <div className="mt-1 truncate font-mono text-xs text-muted-foreground">{url}</div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-xs font-medium hover:bg-muted">
                {copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />} {copied ? "복사됨" : "링크 복사"}
              </button>
              <a href={url} target="_blank" rel="noreferrer" className="btn-neon inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold">
                보고서 열기 <ExternalLink className="size-3.5" />
              </a>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3 text-xs">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={isPublic} onChange={(e) => togglePublic(e.target.checked)} className="size-3.5 accent-accent" />
              링크로 열람 허용 {isPublic ? "(켜짐 — 링크를 아는 사람은 누구나 볼 수 있어요)" : "(꺼짐 — 링크가 열리지 않아요)"}
            </label>
            <button type="button" onClick={remove} disabled={pending} className="inline-flex items-center gap-1 text-muted-foreground hover:text-danger disabled:opacity-50">
              <Trash2 className="size-3.5" /> 보고서 삭제
            </button>
          </div>
        </section>
      )}

      {msg && <p role="status" className={`text-sm ${msg.kind === "ok" ? "text-success" : "text-danger"}`}>{msg.text}</p>}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <div className="min-w-0 space-y-6">
          {formCard}
          {monthsCard}
          {proofsCard}
        </div>
        <div className="min-w-0 space-y-6">
          {uploadCard}
          {mode === "create" && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl glass-card px-6 py-4">
              <p className="text-sm text-muted-foreground">
                {preview ? `${validRows.length}건의 리뷰 링크로 보고서를 만듭니다.` : "엑셀을 올려 미리보기를 확인한 뒤 만들 수 있어요."}
              </p>
              <button type="button" onClick={create} disabled={pending || !preview || validRows.length === 0 || !form.title.trim()} className="btn-neon rounded-full px-6 py-2.5 text-sm font-bold disabled:opacity-50">
                {pending ? "만드는 중…" : "보고서 만들기"}
              </button>
            </div>
          )}
          {mode === "edit" && (
            <section className="rounded-3xl glass-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-baseline gap-2">
                  <h2 className="text-lg font-semibold tracking-tight">등록된 리뷰 링크</h2>
                  <span className="text-xs text-muted-foreground">{existingRows.length}건</span>
                </div>
                <button type="button" onClick={() => openRowForm("new")} disabled={pending || editing === "new"} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-xs font-medium hover:bg-muted disabled:opacity-50">
                  <Plus className="size-3.5" /> 게시물 추가
                </button>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                수치가 바뀌었거나 새 게시물이 올라오면 엑셀을 다시 올리지 않아도 됩니다 — 행을 누르면 그 게시물을 고칠 수 있고, 게시물 추가로 한 건씩 넣을 수 있습니다.
              </p>
              {editing && (editing === "new" || editingRow) && (
                <ReportRowForm
                  key={editing}
                  heading={editingRow ? `#${editingRow.seq} ${editingRow.creator_name ?? hostOf(editingRow.post_url)} 수정` : "게시물 추가"}
                  initial={editingRow ? rowToInput(editingRow) : emptyRowInput()}
                  submitLabel={editingRow ? "저장" : "추가"}
                  pending={pending}
                  error={rowErr?.text ?? null}
                  errorField={rowErr?.field ?? null}
                  focusMetrics={!!editingRow}
                  onSubmit={saveRow}
                  onCancel={() => { setEditing(null); setRowErr(null); }}
                />
              )}
              {existingRows.length === 0 ? (
                <p className="mt-4 text-sm text-muted-foreground">등록된 행이 없습니다. 위에서 엑셀을 올리거나 게시물 추가로 한 건씩 넣어주세요.</p>
              ) : (
                <div className="mt-4 max-h-[480px] overflow-auto">
                  <table className="w-full min-w-[640px] text-sm">
                    <thead>
                      <tr className="border-b border-border text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                        <th className="pb-2 pr-3 font-medium">#</th>{existingHasCountry && <th className="pb-2 pr-3 font-medium">국가</th>}<th className="pb-2 pr-3 font-medium">채널</th><th className="pb-2 pr-3 font-medium whitespace-nowrap">크리에이터</th><th className="pb-2 pr-3 font-medium whitespace-nowrap">리뷰</th><th className="pb-2 pr-3 font-medium">팔로워</th><th className="pb-2 pr-3 font-medium">반응 · 노출</th><th className="pb-2 pr-3 font-medium">게시일</th><th className="pb-2 font-medium"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {existingRows.map((r) => (
                        <tr
                          key={r.id}
                          // 좁은 화면에서는 오른쪽 끝의 연필이 표 밖으로 밀리므로, 행 어디를 눌러도 수정 폼이 열리게 한다(링크·버튼은 제외).
                          // 폼이 이미 열려 있으면 행 누르기로는 바꾸지 않는다 — 스크롤하다 잘못 눌러 입력하던 값이 날아가지 않게(연필은 바꾼다)
                          onClick={(e) => { if (pending || editing || (e.target as HTMLElement).closest("a,button")) return; openRowForm(r.id); }}
                          className={`border-b border-border/60 last:border-0 ${editing === r.id ? "bg-accent-soft/30" : editing ? "" : "cursor-pointer hover:bg-muted/40"}`}
                        >
                          <td className="py-2 pr-3 tabular-nums text-muted-foreground">{r.seq}</td>
                          {existingHasCountry && <td className="py-2 pr-3 whitespace-nowrap">{countryLabel(r.country) || "—"}</td>}
                          <td className="py-2 pr-3 whitespace-nowrap" title={channelLabel(r.channel)}>{channelLabel(r.channel).replace(/\s*\(.*\)$/, "")}</td>
                          <td className="py-2 pr-3 max-w-[120px] truncate">
                            {r.creator_url ? <a href={r.creator_url} target="_blank" rel="noreferrer" className="underline underline-offset-2">{r.creator_name ?? hostOf(r.creator_url)}</a> : (r.creator_name ?? "—")}
                          </td>
                          <td className="py-2 pr-3"><a href={r.post_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 whitespace-nowrap text-xs underline underline-offset-2">보기 <ExternalLink className="size-3" /></a></td>
                          <td className="py-2 pr-3 tabular-nums">{fmt(r.followers)}</td>
                          <td className="py-2 pr-3 text-xs tabular-nums"><MetricCell r={r} /></td>
                          <td className="py-2 pr-3 tabular-nums whitespace-nowrap text-muted-foreground">{r.posted_at ?? "—"}</td>
                          <td className="py-2 text-right whitespace-nowrap">
                            <button type="button" onClick={() => openRowForm(r.id)} disabled={pending} aria-label={`${r.seq}번 행 수정`} title="수치 · 링크 수정" className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-50"><Pencil className="size-3.5" /></button>
                            <button type="button" onClick={() => removeRow(r.id)} disabled={pending} aria-label={`${r.seq}번 행 삭제`} title="행 삭제" className="ml-1 p-1 text-muted-foreground hover:text-danger disabled:opacity-50"><Trash2 className="size-3.5" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
