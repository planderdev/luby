import Image from "next/image";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PrintButton } from "@/app/r/[token]/PrintButton";
import { SEEDING_STEPS } from "@/lib/seeding/messages";
import { kstParts } from "@/lib/kst";
import type { SeedingStatus } from "@/lib/seeding/types";

const STEP_NOW = [
  "제안을 보내고 답을 기다리는 중", "게시일과 조건을 맞추는 중", "제품 받을 정보를 확인하는 중", "제품을 보내고 수령을 확인하는 중",
  "촬영 중이거나 초안을 확인하는 중", "게시를 기다리거나 게시물을 확인하는 중", "인사이트를 받고 마무리하는 중",
];
type Row = SeedingStatus["accounts"][number];
const day = (s: string | null) => (s ? `${Number(s.slice(5, 7))}월 ${Number(s.slice(8, 10))}일` : "미정");
const kind = (a: Row) => (a.is_paid ? "유료 릴스" : "제품 체험");

function Handle({ a }: { a: Row }) {
  return (
    <a href={`https://www.instagram.com/${a.handle}/`} target="_blank" rel="noreferrer" className="text-xs text-accent-ink underline-offset-4 hover:underline">
      @{a.handle}
    </a>
  );
}

/** 시딩 진행 현황 공개 화면 — /r/<token>. 단가·연락처·메모·멘트는 RPC 단계에서 빠져 있다. */
export function SeedingStatusView({ data }: { data: SeedingStatus }) {
  const live = data.accounts.filter((a) => a.contacted);
  const waiting = data.accounts.filter((a) => !a.contacted);
  const posted = data.accounts.filter((a) => a.post_url);
  const done = live.filter((a) => a.step > 6).length;
  const k = kstParts(data.updated_at);
  const groups = [
    { label: "유료 릴스", rows: waiting.filter((a) => a.is_paid) },
    { label: "제품 체험", rows: waiting.filter((a) => !a.is_paid) },
  ].filter((g) => g.rows.length > 0);

  return (
    <main className="min-h-screen bg-canvas px-4 py-8 text-foreground sm:px-6 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between gap-3">
          <Image src="/logo.png" alt="Luby" width={1298} height={410} className="h-6 w-auto invert dark:invert-0" />
          <div className="flex items-center gap-2 print:hidden"><ThemeToggle /><PrintButton /></div>
        </div>
        {data.business_name && <p className="mt-10 text-sm text-muted-foreground">{data.business_name}</p>}
        <h1 className="display mt-1 break-keep text-3xl font-semibold sm:text-4xl">{data.title} 진행 현황</h1>
        <p className="mt-2 text-sm text-muted-foreground">마지막 기록 {k.year}년 {k.month}월 {k.day}일 {String(k.hours).padStart(2, "0")}:{String(k.minutes).padStart(2, "0")}</p>
        <p className="mt-5 max-w-2xl break-keep text-lg">
          크리에이터 <b>{live.length}명</b>과 연락했고, 게시된 릴스는 <b>{posted.length}편</b>이에요.
          {waiting.length > 0 && <> 제안을 보낼 후보가 <b>{waiting.length}명</b> 더 있어요.</>}
        </p>

        <h2 className="mt-10 text-lg font-semibold">단계별 인원</h2>
        <ol className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-border bg-border sm:grid-cols-4 lg:grid-cols-8">
          {[...SEEDING_STEPS, "완료"].map((s, i) => {
            const n = i === 7 ? done : live.filter((a) => a.step === i).length;
            return (
              <li key={s} className="bg-background p-4">
                <span className="block text-xs font-medium text-muted-foreground">{i < 7 ? `${i + 1}. ` : ""}{s}</span>
                <span className={`mt-1 block text-2xl tabular-nums ${n ? "font-semibold" : "text-muted-foreground"}`}>{n}</span>
              </li>
            );
          })}
        </ol>

        <h2 className="mt-10 text-lg font-semibold">연락한 크리에이터</h2>
        {live.length === 0 ? (
          <p className="mt-3 rounded-3xl bg-muted p-8 text-center text-sm text-muted-foreground">아직 연락을 시작한 크리에이터가 없어요.</p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-3xl border border-border bg-background">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr className="border-b border-border">
                  <th className="px-5 py-3 font-medium">크리에이터</th><th className="px-3 py-3 font-medium">유형</th>
                  <th className="px-3 py-3 text-right font-medium">팔로워</th><th className="px-5 py-3 font-medium">지금 단계</th><th className="px-5 py-3 font-medium">게시일</th>
                </tr>
              </thead>
              <tbody>
                {live.map((a) => (
                  <tr key={a.handle} className="border-b border-border align-top last:border-0">
                    <th scope="row" className="px-5 py-3 font-semibold">{a.name}<span className="block font-normal"><Handle a={a} /></span></th>
                    <td className="px-3 py-3">{kind(a)}</td>
                    <td className="px-3 py-3 text-right tabular-nums">{a.followers?.toLocaleString("ko-KR") ?? "미확인"}</td>
                    <td className="px-5 py-3">
                      <b className="font-semibold">{a.step > 6 ? "완료" : SEEDING_STEPS[a.step]}</b>
                      {a.step < 7 && <span className="block text-xs text-muted-foreground">{STEP_NOW[a.step]}</span>}
                    </td>
                    <td className="px-5 py-3">
                      {a.post_url ? <a href={a.post_url} target="_blank" rel="noreferrer" className="text-accent-ink underline underline-offset-4">게시물 보기</a> : day(a.post_date)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {groups.length > 0 && (
          <>
            <h2 className="mt-10 text-lg font-semibold">제안을 보낼 후보</h2>
            <p className="mt-1 text-sm text-muted-foreground">순서와 인원은 회신 상황에 따라 바뀔 수 있어요.</p>
            {groups.map((g) => (
              <section key={g.label} className="mt-4">
                <h3 className="text-sm font-semibold">{g.label} {g.rows.length}명</h3>
                <ul className="mt-2 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2 lg:grid-cols-3">
                  {g.rows.map((a) => <li key={a.handle}>{a.name} <Handle a={a} /></li>)}
                </ul>
              </section>
            ))}
          </>
        )}
        <footer className="mt-12 border-t border-border pt-4 text-xs text-muted-foreground">
          이 화면은 열 때마다 최신 기록을 보여 줘요.{data.hold_count > 0 && ` 보류하거나 거절한 ${data.hold_count}명은 명단에서 뺐어요.`} 운영 (주)플랜더
        </footer>
      </div>
    </main>
  );
}
