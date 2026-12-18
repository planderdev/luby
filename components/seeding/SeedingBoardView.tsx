"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { AccountPatch, BoardPatch } from "@/app/dashboard/operator/seeding/actions";
import {
  COMMON_FIELDS, SEEDING_STEPS, STEP_INFO, copyKey, defaultText, fillMessage, messagesFor, type SeedingKind, type SeedingMessage,
} from "@/lib/seeding/messages";
import { callNameFrom, normalizeHandle, parseFollowers, parseSeedingRows, parseTsv, type SeedingImportRow } from "@/lib/seeding/import";
import type { SeedingAccount, SeedingBoard } from "@/lib/seeding/types";

type Fail = { ok: false; error: string };
export type SeedingActions = {
  updateAccount: (id: string, patch: AccountPatch) => Promise<{ ok: true; account: SeedingAccount } | Fail>;
  updateBoard: (id: string, patch: BoardPatch) => Promise<{ ok: true; board: Pick<SeedingBoard, "token" | "is_public" | "common" | "copies" | "templates"> } | Fail>;
  addAccounts: (id: string, rows: SeedingImportRow[]) => Promise<{ ok: true; added: SeedingAccount[]; existing: number } | Fail>;
  deleteAccount: (id: string) => Promise<{ ok: true } | Fail>;
};
type View = "accounts" | "flow" | "common" | "share";
const VIEWS: { id: View; label: string }[] = [
  { id: "accounts", label: "계정별 진행" }, { id: "flow", label: "소통 흐름과 멘트" }, { id: "common", label: "공통 정보" }, { id: "share", label: "광고주 공유" },
];

const btn = "rounded-full border border-border bg-background px-3.5 py-1.5 text-sm font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50";
const solid = "rounded-full bg-foreground px-4 py-1.5 text-sm font-medium text-background hover:bg-foreground/90 disabled:cursor-not-allowed disabled:opacity-50";
const field = "mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-accent";
const label = "block text-xs font-medium text-muted-foreground";
const day = (s: string | null | undefined) => (s && /^\d{4}-\d\d-\d\d$/.test(s) ? `${Number(s.slice(5, 7))}월 ${Number(s.slice(8, 10))}일` : s ?? "");
const addDays = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const kindOf = (a: SeedingAccount): SeedingKind => (a.is_paid ? "paid" : "trial");
const contacted = (a: SeedingAccount) => a.step > 0 || Object.keys(a.sent).length > 0;

export function SeedingBoardView({ board: board0, accounts: accounts0, today, siteUrl, actions }: {
  board: SeedingBoard; accounts: SeedingAccount[]; today: string; siteUrl: string; actions: SeedingActions;
}) {
  const router = useRouter();
  const [board, setBoard] = useState(board0);
  const [accounts, setAccounts] = useState(accounts0);
  const [view, setView] = useState<View>("accounts");
  const [step, setStep] = useState<number | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<SeedingKind>("paid");
  const [adding, setAdding] = useState(false);
  const [status, setStatus] = useState<{ text: string; bad?: boolean }>({ text: "기록은 자동으로 저장돼요" });
  const busy = useRef(0);

  // 다른 운영자의 기록 — 창으로 돌아올 때 새로 읽는다
  useEffect(() => { if (busy.current === 0) { setAccounts(accounts0); setBoard(board0); } }, [accounts0, board0]);
  useEffect(() => {
    const on = () => { if (document.visibilityState === "visible" && busy.current === 0) router.refresh(); };
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, [router]);

  async function run<T extends { ok: true }>(work: () => Promise<T | Fail>): Promise<T | null> {
    busy.current++;
    setStatus({ text: "저장하는 중" });
    try {
      const r = await work();
      setStatus(r.ok ? { text: "저장됐어요" } : { text: r.error, bad: true });
      return r.ok ? r : null;
    } catch {
      setStatus({ text: "저장하지 못했어요. 연결을 확인하고 다시 눌러 주세요", bad: true });
      return null;
    } finally {
      busy.current--;
    }
  }
  const saveAccount = async (id: string, patch: AccountPatch) => {
    const r = await run(() => actions.updateAccount(id, patch));
    if (r) setAccounts((l) => l.map((a) => (a.id === id ? r.account : a)));
    return !!r;
  };
  const saveBoard = async (patch: BoardPatch) => {
    const r = await run(() => actions.updateBoard(board.id, patch));
    if (r) setBoard((b) => ({ ...b, ...r.board }));
    return !!r;
  };

  const isDue = (a: SeedingAccount) => !!a.next_contact && a.next_contact <= today && !a.hold && a.step < 7;
  const open = accounts.filter((a) => !a.hold && a.step < 7);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const due = (a: SeedingAccount) => Number(!!a.next_contact && a.next_contact <= today && !a.hold && a.step < 7);
    return accounts
      .filter((a) => (step === null || (a.step === step && !a.hold)) && (!q || `${a.handle} ${a.name} ${a.call_name}`.toLowerCase().includes(q)))
      .map((a, i) => ({ a, i }))
      .sort((x, y) => due(y.a) - due(x.a) || Number(!!x.a.hold) - Number(!!y.a.hold) || Number(x.a.step > 6) - Number(y.a.step > 6) || Number(contacted(y.a)) - Number(contacted(x.a)) || y.a.step - x.a.step || x.i - y.i)
      .map((x) => x.a);
  }, [accounts, query, step, today]);
  const current = accounts.find((a) => a.id === selected) ?? null;

  const card = (m: SeedingMessage, k: SeedingKind, a?: SeedingAccount) => (
    <MessageCard key={`${a?.id ?? k}-${m.id}`} m={m} kind={k} account={a} board={board} today={today}
      example={accounts.find((x) => x.is_paid === (k === "paid") && x.offer_text)}
      onSent={a ? () => {
        const wait = (k === "paid" && m.paidWait) || m.wait;
        return saveAccount(a.id, { sent: { id: m.id, date: today }, next_contact: wait ? addDays(today, wait) : null });
      } : undefined}
      onCopySave={(value) => {
        if (!m.custom) return saveBoard({ copy: { key: copyKey(m, k), value } });
        const t = board.templates.find((x) => x.id === m.id);
        return t && value ? saveBoard({ template: { op: "upsert", value: { ...t, text: value } } }) : Promise.resolve(false);
      }} />
  );

  return (
    <div className="mt-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <p className="text-muted-foreground">
          오늘 연락할 계정 <b className="text-foreground">{accounts.filter(isDue).length}개</b>, 완료 <b className="text-foreground">{accounts.filter((a) => a.step > 6).length}개</b>, 보류와 거절 <b className="text-foreground">{accounts.filter((a) => a.hold).length}개</b>
        </p>
        <p role="status" className={status.bad ? "rounded-lg bg-warning-soft px-2.5 py-1 text-warning" : "text-xs text-muted-foreground"}>{status.text}</p>
      </div>

      <div className="mt-4 overflow-x-auto rounded-3xl border border-border bg-background">
        <div className="grid min-w-[820px] grid-cols-7 divide-x divide-border">
          {SEEDING_STEPS.map((s, i) => {
            const rows = open.filter((a) => a.step === i), on = view === "accounts" && step === i;
            return (
              <button key={s} type="button" aria-pressed={on} onClick={() => { setView("accounts"); setStep(on ? null : i); setSelected(null); }}
                className={`px-4 py-3 text-left ${on ? "bg-foreground text-background" : "hover:bg-muted"}`}>
                <span className="block text-xs font-medium">{i + 1}. {s}</span>
                <span className={`block text-2xl tabular-nums ${rows.length ? "font-semibold" : "opacity-50"}`}>{rows.length}</span>
                <span className="block text-xs opacity-70">유료 {rows.filter((a) => a.is_paid).length}, 체험 {rows.filter((a) => !a.is_paid).length}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-b border-border">
        <div role="tablist" className="flex flex-wrap gap-x-5">
          {VIEWS.map((v) => (
            <button key={v.id} role="tab" aria-selected={view === v.id} onClick={() => setView(v.id)}
              className={`-mb-px border-b-2 py-2.5 text-sm font-medium ${view === v.id ? "border-accent text-foreground" : "border-transparent text-muted-foreground"}`}>{v.label}</button>
          ))}
        </div>
        {view === "flow" && (
          <div className="mb-2 inline-flex rounded-full bg-muted p-1" role="group" aria-label="협업 유형">
            {(["paid", "trial"] as const).map((k) => (
              <button key={k} aria-pressed={kind === k} onClick={() => setKind(k)} className={`rounded-full px-3.5 py-1 text-sm font-medium ${kind === k ? "bg-background shadow-sm" : "text-muted-foreground"}`}>{k === "paid" ? "유료 릴스" : "제품 체험"}</button>
            ))}
          </div>
        )}
      </div>

      {view === "flow" && (
        <div className="divide-y divide-border">
          {SEEDING_STEPS.map((s, i) => {
            const info = STEP_INFO[kind][i];
            return (
              <section key={s} className="grid gap-5 py-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10">
                <div className="self-start lg:sticky lg:top-6">
                  <h2 className="text-lg font-semibold"><span className="mr-1.5 text-accent-ink">{i + 1}</span>{kind === "trial" && i === 6 ? "마무리" : s}</h2>
                  <p className="mt-1.5 break-keep text-sm text-muted-foreground">{info.desc}</p>
                  <h3 className="mt-3 text-xs font-semibold">확인할 것</h3>
                  <ul className="mt-1 list-disc pl-4 text-sm text-muted-foreground">{info.checks.map((c) => <li key={c}>{c}</li>)}</ul>
                  <h3 className="mt-3 text-xs font-semibold">다음 단계로</h3>
                  <p className="mt-1 break-keep text-sm text-muted-foreground">{info.next}</p>
                </div>
                <div className="grid max-w-2xl gap-5">{messagesFor(i, kind, board.templates).map((m) => card(m, kind))}</div>
              </section>
            );
          })}
        </div>
      )}

      {view === "common" && (
        <div className="py-6">
          <p className="max-w-2xl break-keep text-sm text-muted-foreground">여기 적은 내용이 모든 계정의 멘트에 들어가요. 칸을 벗어나면 저장돼요. 크리에이터의 주소, 연락처, 주민등록번호, 계좌번호는 적지 말고 양식으로만 받아 주세요.</p>
          <div className="mt-5 grid max-w-4xl gap-5 sm:grid-cols-2">
            {COMMON_FIELDS.map((f) => (
              <Saved key={f.key} label={f.key} value={board.common[f.key] ?? ""} placeholder={f.placeholder} help={f.help} onSave={(value) => saveBoard({ common: { key: f.key, value } })} />
            ))}
          </div>
        </div>
      )}

      {view === "share" && <SharePanel board={board} siteUrl={siteUrl} save={saveBoard} />}

      {view === "accounts" && (
        <div className="grid items-start gap-6 py-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <div className={current || adding ? "hidden lg:block" : ""}>
            <div className="flex gap-2">
              <input type="search" aria-label="이름이나 계정 찾기" placeholder="이름이나 계정 찾기" value={query} onChange={(e) => setQuery(e.target.value)} className={`${field} mt-0`} />
              <button type="button" className={`${solid} shrink-0`} onClick={() => { setAdding(true); setSelected(null); }}>계정 추가</button>
            </div>
            {step !== null && <button type="button" className="mt-2 text-xs text-muted-foreground underline underline-offset-4" onClick={() => setStep(null)}>모든 단계 보기</button>}
            <ul className="mt-3 divide-y divide-border overflow-y-auto rounded-3xl border border-border bg-background lg:max-h-[72vh]">
              {shown.length === 0 && <li className="p-8 text-center text-sm text-muted-foreground">{accounts.length ? "조건에 맞는 계정이 없어요" : "계정을 추가하면 여기에 보여요"}</li>}
              {shown.map((a) => (
                <li key={a.id}>
                  <button type="button" aria-current={a.id === selected} onClick={() => { setSelected(a.id); setAdding(false); }} className={`grid w-full grid-cols-[minmax(0,1fr)_auto] gap-x-3 px-4 py-2.5 text-left ${a.id === selected ? "bg-accent-soft" : "hover:bg-muted"}`}>
                    <span className="truncate text-sm font-semibold">{a.name}</span>
                    <span className={`justify-self-end rounded-full px-2 py-0.5 text-xs ${a.step > 6 && !a.hold ? "bg-success-soft text-success" : isDue(a) ? "bg-warning-soft text-warning" : "bg-muted text-muted-foreground"}`}>
                      {a.hold ?? (a.step > 6 ? "완료" : isDue(a) ? "오늘 연락" : a.next_contact ? day(a.next_contact) : contacted(a) ? "회신 대기" : "보내기 전")}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">@{a.handle}</span>
                    <span className="justify-self-end text-xs text-muted-foreground">{a.is_paid ? "유료" : "체험"}{a.step < 7 ? `, ${SEEDING_STEPS[a.step]}` : ""}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          {adding ? (
            <AddPanel onClose={() => setAdding(false)} onAdd={async (rows) => {
              const r = await run(() => actions.addAccounts(board.id, rows));
              if (!r) return null;
              setAccounts((l) => [...l, ...r.added]);
              if (r.added.length === 1) { setSelected(r.added[0].id); setAdding(false); }
              return `${r.added.length}개를 추가했어요${r.existing ? `. 이미 있는 ${r.existing}개는 그대로 두었어요` : ""}`;
            }} />
          ) : current ? (
            <AccountDetail key={current.id} a={current} save={(p) => saveAccount(current.id, p)} back={() => setSelected(null)}
              remove={async () => { if (await run(() => actions.deleteAccount(current.id))) { setAccounts((l) => l.filter((x) => x.id !== current.id)); setSelected(null); } }}
              messages={current.step < 7 ? messagesFor(current.step, kindOf(current), board.templates).map((m) => card(m, kindOf(current), current)) : null} />
          ) : (
            <p className="hidden rounded-3xl bg-muted p-12 text-center text-sm text-muted-foreground lg:block">왼쪽에서 계정을 고르세요</p>
          )}
        </div>
      )}
    </div>
  );
}

/** 칸을 벗어날 때 바뀐 값만 저장하는 입력칸. 저장에 실패하면 적은 값을 그대로 둔다 */
function Saved({ label: text, value, onSave, type = "text", placeholder, help, rows }: {
  label: string; value: string; onSave: (v: string) => Promise<boolean>; type?: "text" | "date"; placeholder?: string; help?: string; rows?: number;
}) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  const blur = () => { if (v.trim() !== value) void onSave(v.trim()); };
  const common = { value: v, placeholder, onBlur: blur, className: field, autoComplete: "off" };
  return (
    <label className={label}>
      {text}
      {rows ? <textarea rows={rows} {...common} onChange={(e) => setV(e.target.value)} /> : <input type={type} {...common} onChange={(e) => setV(e.target.value)} />}
      {help && <span className="mt-1 block font-normal">{help}</span>}
    </label>
  );
}

function MessageCard({ m, kind, account: a, board, today, example, onSent, onCopySave }: {
  m: SeedingMessage; kind: SeedingKind; account?: SeedingAccount; board: SeedingBoard; today: string; example?: SeedingAccount;
  onSent?: () => Promise<boolean>; onCopySave: (value: string) => Promise<boolean>;
}) {
  const key = copyKey(m, kind);
  const text = m.offer ? (a ?? example)?.offer_text ?? "" : (!m.custom && board.copies[key]) || defaultText(m, kind);
  const [draft, setDraft] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const parts = fillMessage(text, {
    ...board.common,
    이름: a?.call_name || a?.name, 제작비: a?.fee, 게시일: day(a?.post_date), 발송일: day(a?.ship_date), 송장: a?.tracking, "전용 링크": a?.link_url,
    "표기 문구": kind === "paid" ? '"광고"' : '"제품 제공" 또는 "협찬"',
  });
  const blanks = Array.from(new Set(parts.flatMap((p) => ("blank" in p ? [p.blank] : []))));
  const sentOn = a?.sent[m.id];
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(parts.map((p) => ("blank" in p ? `[${p.blank}]` : p.text)).join(""));
      setNote(blanks.length ? `복사했어요. 채울 곳: ${blanks.join(", ")}` : "복사했어요");
    } catch { setNote("복사가 막혔어요. 멘트를 직접 선택해 복사해 주세요"); }
  };
  return (
    <article>
      <p className="mb-1.5 flex flex-wrap items-baseline gap-x-2"><b className="text-sm font-semibold">{m.when}</b>{m.hint && <span className="text-xs text-muted-foreground">{m.hint}</span>}</p>
      {draft !== null ? (
        <>
          <textarea aria-label={`${m.when} 멘트 고치기`} rows={10} value={draft} onChange={(e) => setDraft(e.target.value)} className={`${field} leading-relaxed`} autoFocus />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button type="button" className={solid} disabled={!draft.trim()} onClick={async () => { if (await onCopySave(draft)) setDraft(null); }}>이 멘트로 저장</button>
            <button type="button" className={btn} onClick={() => setDraft(null)}>취소</button>
            {!m.custom && board.copies[key] && <button type="button" className="text-xs text-muted-foreground underline underline-offset-4" onClick={async () => { if (await onCopySave("")) setDraft(null); }}>처음 멘트로 되돌리기</button>}
            <span className="text-xs text-muted-foreground">{"{이름}"}처럼 중괄호로 묶은 말은 자동으로 채워져요</span>
          </div>
        </>
      ) : (
        <>
          <div className={`whitespace-pre-wrap break-keep rounded-2xl rounded-tl px-4 py-3 text-sm leading-relaxed [overflow-wrap:anywhere] ${m.situational ? "bg-muted" : "border border-border bg-background"}`}>
            {text ? parts.map((p, i) => ("blank" in p ? <mark key={i} className="rounded bg-accent-soft px-1 font-medium text-accent-ink">{p.blank}</mark> : p.text)) : <span className="text-muted-foreground">아직 1차 문안이 없어요. 계정의 &quot;계정 정보&quot;에서 적어 주세요.</span>}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button type="button" className={a && !m.situational ? solid : btn} disabled={!text} onClick={copy}>복사</button>
            {onSent && <button type="button" className={btn} onClick={() => void onSent()}>{sentOn ? "다시 보냄" : "보냄으로 기록"}</button>}
            {sentOn && <span className="text-xs text-success">{sentOn === today ? "오늘 보냄" : sentOn === "시트" ? "시트에 컨택중으로 표시됨" : `${day(sentOn)} 보냄`}</span>}
            {!m.offer && <button type="button" className="text-xs text-muted-foreground underline underline-offset-4" onClick={() => setDraft(text)}>고치기</button>}
            {m.offer && !a && example && <span className="text-xs text-muted-foreground">예시: {example.name}</span>}
            <span role="status" className="text-xs text-muted-foreground">{note}</span>
          </div>
        </>
      )}
    </article>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <section className="glass-card rounded-3xl p-5"><h3 className="mb-3 text-sm font-semibold">{title}</h3>{children}</section>;
}

function AccountDetail({ a, save, remove, back, messages }: {
  a: SeedingAccount; save: (p: AccountPatch) => Promise<boolean>; remove: () => Promise<void>; back: () => void; messages: ReactNode;
}) {
  const [confirming, setConfirming] = useState(false);
  const info = STEP_INFO[kindOf(a)][Math.min(a.step, 6)];
  const left = info.checks.filter((_, i) => !a.checks[`${a.step}-${i}`]).length;
  const text = (k: "fee" | "tracking" | "link_url" | "post_url" | "contact" | "price" | "care" | "category" | "name" | "call_name" | "offer_text" | "memo") => (v: string) => save({ [k]: v });
  return (
    <div className="grid min-w-0 gap-5">
      <button type="button" className={`${btn} justify-self-start lg:hidden`} onClick={back}>목록으로</button>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl font-semibold">{a.name}</h2>
          <p className="mt-0.5 text-sm text-muted-foreground"><a className="text-accent-ink underline underline-offset-4" href={`https://www.instagram.com/${a.handle}/`} target="_blank" rel="noreferrer">@{a.handle}</a>{a.followers != null && `, 팔로워 ${a.followers.toLocaleString("ko-KR")}명`}{a.category && `, ${a.category}`}</p>
          <p className="text-sm text-muted-foreground">{a.contact && `연락: ${a.contact}`}{a.contact && a.price && " / "}{a.price && `시트 단가 ${a.price}`}</p>
        </div>
        <div className="flex gap-2">
          {a.hold ? <button type="button" className={solid} onClick={() => void save({ hold: null })}>{a.hold} 풀기</button> : (
            <><button type="button" className={btn} onClick={() => void save({ hold: "보류", next_contact: null })}>보류</button><button type="button" className={btn} onClick={() => void save({ hold: "거절", next_contact: null })}>거절</button></>
          )}
        </div>
      </div>
      {a.care && <p className="break-keep rounded-2xl bg-warning-soft px-4 py-2.5 text-sm text-warning">확인할 점: {a.care}</p>}
      {(a.sent["form-ship"] || a.sent["form-settle"]) && (
        <p className="flex flex-wrap gap-2 text-sm">
          {a.sent["form-ship"] && <span className="rounded-full bg-success-soft px-3 py-1 text-success">배송 정보 양식 받음 {day(a.sent["form-ship"])}</span>}
          {a.sent["form-settle"] && <span className="rounded-full bg-success-soft px-3 py-1 text-success">정산 정보 양식 받음 {day(a.sent["form-settle"])}</span>}
          {a.sent["luby-yes"] && <span className="rounded-full bg-success-soft px-3 py-1 text-success">루비 가입함 (본인 답)</span>}
          {a.sent["luby-no"] && <span className="rounded-full bg-muted px-3 py-1 text-muted-foreground">루비 미가입 (본인 답)</span>}
        </p>
      )}
      <Panel title={a.step > 6 ? "모든 단계를 마쳤어요" : `${a.step + 1}단계 ${SEEDING_STEPS[a.step]}`}>
        {a.step < 7 && (
          <div className="flex flex-wrap gap-2">
            {info.checks.map((c, i) => {
              const k = `${a.step}-${i}`, on = !!a.checks[k];
              return (
                <label key={k} className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${on ? "border-transparent bg-success-soft text-success" : "border-border"}`}>
                  <input type="checkbox" checked={on} onChange={(e) => void save({ check: { key: k, on: e.target.checked } })} className="size-4 accent-[#e30080]" />{c}
                </label>
              );
            })}
          </div>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {a.step < 7 && <button type="button" className={solid} onClick={() => void save({ step: a.step + 1, next_contact: null })}>{a.step === 6 ? "완료로 표시" : `${SEEDING_STEPS[a.step + 1]} 단계로 넘기기`}</button>}
          {a.step > 0 && <button type="button" className="text-sm text-muted-foreground underline underline-offset-4" onClick={() => void save({ step: a.step - 1 })}>이전 단계로</button>}
          {a.step < 7 && left > 0 && <span className="text-xs text-muted-foreground">아직 확인하지 않은 것 {left}개</span>}
        </div>
      </Panel>
      {messages && <div className="grid max-w-2xl gap-5">{messages}</div>}
      <Panel title="일정과 조건">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <Saved label="다음 연락일" type="date" value={a.next_contact ?? ""} onSave={(v) => save({ next_contact: v || null })} />
          {a.is_paid && <Saved label="제작비" value={a.fee} placeholder="예: 80만 원" onSave={text("fee")} />}
          <Saved label="게시일" type="date" value={a.post_date ?? ""} onSave={(v) => save({ post_date: v || null })} />
          <Saved label="발송일" type="date" value={a.ship_date ?? ""} onSave={(v) => save({ ship_date: v || null })} />
          <Saved label="송장" value={a.tracking} placeholder="택배사와 번호" onSave={text("tracking")} />
          {a.is_paid && <Saved label="전용 링크" value={a.link_url} placeholder="https://" onSave={text("link_url")} />}
          <Saved label="게시물 주소" value={a.post_url} placeholder="https://" onSave={text("post_url")} />
        </div>
        <div className="mt-3"><Saved label="메모" rows={3} value={a.memo} placeholder="주소, 연락처, 계좌번호는 적지 마세요" onSave={text("memo")} /></div>
      </Panel>
      <details className="glass-card rounded-3xl p-5">
        <summary className="cursor-pointer text-sm font-semibold">계정 정보</summary>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Saved label="이름" value={a.name} onSave={text("name")} />
          <Saved label="멘트에서 부르는 이름" value={a.call_name} onSave={text("call_name")} />
          <label className={label}>유형<select className={field} value={kindOf(a)} onChange={(e) => void save({ is_paid: e.target.value === "paid" })}><option value="paid">유료 릴스</option><option value="trial">제품 체험</option></select></label>
          <Saved label="팔로워" value={a.followers?.toString() ?? ""} placeholder="예: 43000, 4.3만" onSave={(v) => save({ followers: parseFollowers(v) })} />
          <Saved label="연락 창구" value={a.contact} onSave={text("contact")} />
          <Saved label="단가 메모" value={a.price} onSave={text("price")} />
        </div>
        <div className="mt-3 grid gap-3">
          <Saved label="확인할 점" rows={2} value={a.care} onSave={text("care")} />
          <Saved label="1차 제안 문안" rows={5} value={a.offer_text} onSave={text("offer_text")} />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {confirming ? (
            <><span className="text-sm">{a.name} 계정과 기록을 지울까요? 되돌릴 수 없어요.</span><button type="button" className={solid} onClick={() => void remove()}>지우기</button><button type="button" className={btn} onClick={() => setConfirming(false)}>취소</button></>
          ) : <button type="button" className="text-xs text-muted-foreground underline underline-offset-4" onClick={() => setConfirming(true)}>이 계정 지우기</button>}
        </div>
      </details>
    </div>
  );
}

function AddPanel({ onAdd, onClose }: { onAdd: (rows: SeedingImportRow[]) => Promise<string | null>; onClose: () => void }) {
  const [mode, setMode] = useState<"one" | "paste">("one");
  const [one, setOne] = useState({ handle: "", name: "", paid: true, followers: "", contact: "", price: "", offer: "" });
  const [pasted, setPasted] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const parsed = useMemo(() => (pasted.trim() ? parseSeedingRows(parseTsv(pasted)) : null), [pasted]);
  const submit = async (rows: SeedingImportRow[]) => {
    setPending(true);
    const r = await onAdd(rows);
    setPending(false);
    if (r) { setMessage(r); setPasted(""); }
  };
  const handle = normalizeHandle(one.handle);
  const set = (k: keyof typeof one) => (e: { target: { value: string } }) => setOne((o) => ({ ...o, [k]: e.target.value }));
  return (
    <section className="glass-card min-w-0 rounded-3xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">계정 추가</h2>
        <button type="button" className={btn} onClick={onClose}>닫기</button>
      </div>
      <div className="mt-3 inline-flex rounded-full bg-muted p-1" role="group" aria-label="추가 방법">
        {([["one", "한 명씩"], ["paste", "시트에서 붙여넣기"]] as const).map(([m, t]) => <button key={m} type="button" aria-pressed={mode === m} onClick={() => { setMode(m); setMessage(null); }} className={`rounded-full px-3.5 py-1 text-sm font-medium ${mode === m ? "bg-background shadow-sm" : "text-muted-foreground"}`}>{t}</button>)}
      </div>
      {mode === "one" ? (
        <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={(e) => {
          e.preventDefault();
          if (!handle) return;
          const name = one.name.trim();
          void submit([{ handle, name, call_name: callNameFrom(one.offer, name), is_paid: one.paid, followers: parseFollowers(one.followers), category: "", contact: one.contact, price: one.price, care: "", offer_text: one.offer, contacted: false, hold: null }]);
        }}>
          <label className={label}>인스타그램 아이디나 주소<input required className={field} value={one.handle} onChange={set("handle")} placeholder="@아이디" />{one.handle && !handle && <span className="mt-1 block text-danger">영문, 숫자, 마침표, 밑줄만 쓸 수 있어요</span>}</label>
          <label className={label}>이름<input required maxLength={80} className={field} value={one.name} onChange={set("name")} /></label>
          <label className={label}>유형<select className={field} value={one.paid ? "paid" : "trial"} onChange={(e) => setOne((o) => ({ ...o, paid: e.target.value === "paid" }))}><option value="paid">유료 릴스</option><option value="trial">제품 체험</option></select></label>
          <label className={label}>팔로워<input className={field} value={one.followers} onChange={set("followers")} placeholder="예: 43000, 4.3만" /></label>
          <label className={label}>연락 창구<input className={field} value={one.contact} onChange={set("contact")} placeholder="DM 또는 업무용 메일" /></label>
          <label className={label}>단가 메모<input className={field} value={one.price} onChange={set("price")} /></label>
          <label className={`${label} sm:col-span-2`}>1차 제안 문안<textarea rows={5} className={field} value={one.offer} onChange={set("offer")} placeholder="안녕하세요 ○○님, ..." /></label>
          <div><button className={solid} disabled={pending || !handle || !one.name.trim()}>추가하기</button></div>
        </form>
      ) : (
        <div className="mt-4">
          <p className="break-keep text-sm text-muted-foreground">구글 시트에서 머리글 줄(계정, 계정 이름, 구분 등)까지 함께 복사해 붙여 넣으세요. 이미 있는 계정은 바뀌지 않고 새 계정만 들어가요.</p>
          <textarea aria-label="시트에서 복사한 표" rows={7} className={`${field} font-mono text-xs`} value={pasted} onChange={(e) => { setPasted(e.target.value); setMessage(null); }} />
          {parsed && (parsed.error ? <p role="alert" className="mt-2 text-sm text-warning">{parsed.error}</p> : (
            <div className="mt-3">
              <p className="text-sm">계정 {parsed.rows.length}개를 찾았어요{parsed.skipped.length > 0 && `. 아이디가 잘못됐거나 겹쳐서 뺀 것: ${parsed.skipped.slice(0, 5).join(", ")}${parsed.skipped.length > 5 ? ` 외 ${parsed.skipped.length - 5}개` : ""}`}</p>
              <button type="button" className={`${solid} mt-2`} disabled={pending || parsed.rows.length === 0} onClick={() => void submit(parsed.rows)}>{parsed.rows.length}개 추가하기</button>
            </div>
          ))}
        </div>
      )}
      {message && <p role="status" className="mt-3 text-sm text-success">{message}</p>}
    </section>
  );
}

function SharePanel({ board, siteUrl, save }: { board: SeedingBoard; siteUrl: string; save: (p: BoardPatch) => Promise<boolean> }) {
  const url = `${siteUrl}/r/${board.token}`;
  const [note, setNote] = useState("");
  const [confirming, setConfirming] = useState(false);
  return (
    <div className="max-w-2xl py-6">
      <p className="break-keep text-sm text-muted-foreground">광고주는 로그인 없이 이 링크로 현황만 봐요. 이름, 계정, 팔로워, 유형, 단계, 게시일, 게시물 링크가 보이고 단가, 연락처, 메모, 멘트는 나가지 않아요. 링크를 가진 사람은 누구나 볼 수 있으니 담당자에게만 전해 주세요.</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" className={board.is_public ? btn : solid} onClick={() => void save({ is_public: !board.is_public })}>{board.is_public ? "공유 끄기" : "공유 켜기"}</button>
        <span className="text-sm">{board.is_public ? "지금 링크로 볼 수 있어요" : "지금은 링크를 열어도 보이지 않아요"}</span>
      </div>
      {board.is_public && (
        <div className="mt-4 rounded-2xl bg-muted p-4">
          <p className="break-all text-sm">{url}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="button" className={solid} onClick={async () => { try { await navigator.clipboard.writeText(url); setNote("복사했어요"); } catch { setNote("주소를 직접 선택해 복사해 주세요"); } }}>링크 복사</button>
            <a className={btn} href={url} target="_blank" rel="noreferrer">광고주 화면 보기</a>
            {confirming ? (
              <><span className="text-sm">지금 링크는 더 이상 열리지 않아요.</span><button type="button" className={btn} onClick={async () => { if (await save({ rotate: true })) { setConfirming(false); setNote("새 링크로 바꿨어요"); } }}>새 링크로 바꾸기</button><button type="button" className={btn} onClick={() => setConfirming(false)}>취소</button></>
            ) : <button type="button" className="text-xs text-muted-foreground underline underline-offset-4" onClick={() => setConfirming(true)}>링크 새로 만들기</button>}
            <span role="status" className="text-xs text-muted-foreground">{note}</span>
          </div>
        </div>
      )}
    </div>
  );
}
