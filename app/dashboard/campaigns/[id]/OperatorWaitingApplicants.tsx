import Link from "next/link";
import { Hourglass } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { kstParts } from "@/lib/kst";

/** 선정 기한 — 응모(기간 모집은 모집 마감) 뒤 이 일수가 지나면 '기한 초과'. DB waiting_applications 의 기본값과 같다 */
const SELECT_DUE_DAYS = 7;

export type WaitingApplicantRow = { id: string; influencerId: string; name: string; applied: string; waitDays: number; overdue: boolean };

/**
 * 운영자 전용 — 이 캠페인에서 광고주의 선정을 기다리는 응모자와 대기 일수(읽기 전용).
 * 응모자 목록은 광고주(소유주)에게만 보여서, 광고주가 답하지 않으면 운영자는 누가 얼마나 기다리는지 볼 곳이 없었다(2026-12-22).
 * 대신 선정은 바로 아래 '운영자 강제 매칭'에서 한다(알림·감사 로그가 남는 경로).
 */
export async function OperatorWaitingApplicants({
  campaignId,
  alwaysOpen,
  recruitEnd,
}: {
  campaignId: string;
  alwaysOpen: boolean;
  recruitEnd: string;
}) {
  const supabase = await createClient();
  const { data: apps } = await supabase
    .from("applications")
    .select("id, influencer_id, created_at")
    .eq("campaign_id", campaignId)
    .eq("status", "pending")
    .order("created_at", { ascending: true });
  if (!apps || apps.length === 0) return null;

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, name")
    .in("id", apps.map((a) => a.influencer_id));
  const nameOf = new Map((profiles ?? []).map((p) => [p.id, p.name]));

  const now = Date.now();
  const recruitEndMs = new Date(recruitEnd).getTime();
  const rows: WaitingApplicantRow[] = apps.map((a) => {
    const appliedMs = new Date(a.created_at).getTime();
    // 기간 모집은 모집이 끝나야 선정하므로 마감일부터 센다 (상시 모집은 응모일부터)
    const waitFrom = alwaysOpen ? appliedMs : Math.max(appliedMs, recruitEndMs);
    const waitDays = Math.max(0, Math.floor((now - waitFrom) / 864e5));
    const d = kstParts(a.created_at);
    return {
      id: a.id,
      influencerId: a.influencer_id,
      name: nameOf.get(a.influencer_id) ?? "크리에이터",
      applied: `${d.year}.${String(d.month).padStart(2, "0")}.${String(d.day).padStart(2, "0")}`,
      waitDays,
      overdue: now - waitFrom > SELECT_DUE_DAYS * 864e5,
    };
  });
  return <WaitingApplicantsCard rows={rows} />;
}

/** 표시만 담당 (데이터는 위에서 조회) */
export function WaitingApplicantsCard({ rows }: { rows: WaitingApplicantRow[] }) {
  const overdueCount = rows.filter((r) => r.overdue).length;

  return (
    <section id="operator-waiting" className="mt-10 scroll-mt-24 rounded-3xl glass-card p-6 lg:p-8">
      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-warning-soft text-warning">
          <Hourglass className="size-5" />
        </div>
        <div>
          <h3 className="text-lg font-semibold tracking-tight">
            선정 대기 응모자 {rows.length}명
            {overdueCount > 0 && <span className="ml-2 text-sm font-medium text-warning">기한 초과 {overdueCount}명</span>}
          </h3>
          <p className="mt-0.5 text-sm text-muted-foreground">
            광고주가 아직 선정하지 않은 응모예요. 광고주에게 연락하거나, 아래 운영자 강제 매칭에서 이름을 검색해 대신 선정할 수 있어요.
          </p>
        </div>
      </div>
      <ul className="mt-5 divide-y divide-border rounded-2xl bg-background">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-sm">
            <Link href={`/dashboard/creators/${r.influencerId}`} className="min-w-0 flex-1 basis-full truncate font-medium underline-offset-4 hover:underline sm:basis-0">
              {r.name}
            </Link>
            <span className="shrink-0 text-xs text-muted-foreground">응모 {r.applied}</span>
            <span
              className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${r.overdue ? "bg-warning-soft text-warning" : "bg-muted text-muted-foreground"}`}
            >
              {r.waitDays}일째 대기
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
