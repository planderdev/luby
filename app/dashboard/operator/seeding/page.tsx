import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentProfile } from "@/lib/supabase/queries";
import { createClient } from "@/lib/supabase/server";
import { ListLoadError } from "@/components/dashboard/ListLoadError";
import { NewSeedingBoard } from "@/components/seeding/NewSeedingBoard";
import { logError } from "@/lib/error-log";

export const metadata = { title: "시딩 관리" };

/** 시딩 관리 — 제안부터 정산까지 크리에이터 연락을 기록하는 보드 목록(운영자 전용) */
export default async function SeedingBoardsPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "operator" || !profile.approved) redirect("/dashboard");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("seeding_boards")
    .select("id, title, business_name, is_public, updated_at, seeding_accounts(count)")
    .order("updated_at", { ascending: false })
    .limit(100);
  if (error) await logError({ source: "server", message: `seeding_boards list: ${error.message}`, path: "/dashboard/operator/seeding" });
  const boards = (data ?? []) as unknown as { id: string; title: string; business_name: string; is_public: boolean; updated_at: string; seeding_accounts: { count: number }[] | null }[];

  return (
    <div>
      <h1 className="display text-3xl font-semibold lg:text-4xl">시딩 관리</h1>
      <p className="mt-2 max-w-2xl break-keep text-sm text-muted-foreground">
        크리에이터에게 보낼 멘트와 진행 상황을 제안부터 정산까지 한곳에 기록해요. 광고주에게는 공유 링크로 현황만 보여 줄 수 있어요.
      </p>
      <NewSeedingBoard />
      {error ? (
        <div className="mt-6"><ListLoadError label="시딩 보드" /></div>
      ) : boards.length === 0 ? (
        <p className="mt-6 rounded-3xl bg-muted p-10 text-center text-sm text-muted-foreground">아직 시딩 보드가 없어요. 위에서 첫 보드를 만들어 보세요.</p>
      ) : (
        <ul className="mt-6 grid gap-3">
          {boards.map((b) => (
            <li key={b.id}>
              <Link href={`/dashboard/operator/seeding/${b.id}`} className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-3xl p-5">
                <span className="min-w-0">
                  <span className="block break-keep font-semibold">{b.title}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {b.business_name ? `${b.business_name}, ` : ""}계정 {b.seeding_accounts?.[0]?.count ?? 0}개
                  </span>
                </span>
                <span className={`rounded-full px-2.5 py-1 text-xs ${b.is_public ? "bg-success-soft text-success" : "bg-muted text-muted-foreground"}`}>{b.is_public ? "공유 중" : "공유 꺼짐"}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
