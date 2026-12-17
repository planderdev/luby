import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getCurrentProfile } from "@/lib/supabase/queries";
import { createClient } from "@/lib/supabase/server";
import { asUuid } from "@/lib/query-params";
import { kstDateValue } from "@/lib/kst";
import { ListLoadError } from "@/components/dashboard/ListLoadError";
import { SeedingMessagesView } from "@/components/seeding/SeedingMessagesView";
import type { SeedingAccount, SeedingBoard } from "@/lib/seeding/types";
import { updateSeedingAccount, updateSeedingBoard } from "../../actions";

export const metadata = { title: "시딩 메시지 관리" };

/** 시딩 메시지 관리 — 계정별 1차 제안 문안과 단계별 멘트(기본·고친 것·새로 만든 것)를 한곳에서 고친다 */
export default async function SeedingMessagesPage({ params }: { params: Promise<{ id: string }> }) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "operator" || !profile.approved) redirect("/dashboard");
  const id = asUuid((await params).id);
  if (!id) notFound();

  const supabase = await createClient();
  const [{ data: board }, { data: accounts, error }] = await Promise.all([
    supabase.from("seeding_boards").select("id, token, title, business_name, is_public, common, copies, templates").eq("id", id).maybeSingle(),
    supabase.from("seeding_accounts").select("*").eq("board_id", id).order("created_at").order("handle").limit(1000),
  ]);
  if (!board) notFound();
  const b = { ...board, templates: Array.isArray(board.templates) ? board.templates : [] } as unknown as SeedingBoard;

  return (
    <div>
      <Link href={`/dashboard/operator/seeding/${id}`} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> {board.title}
      </Link>
      <h1 className="display mt-3 break-keep text-3xl font-semibold lg:text-4xl">메시지 관리</h1>
      <p className="mt-2 max-w-2xl break-keep text-sm text-muted-foreground">
        크리에이터에게 보낼 DM 내용을 모아 고쳐요. 여기서 고친 내용은 보드의 계정별 진행 화면에 바로 쓰여요.
      </p>
      {error ? (
        <div className="mt-6"><ListLoadError label="계정" /></div>
      ) : (
        <SeedingMessagesView board={b} accounts={(accounts ?? []) as unknown as SeedingAccount[]} today={kstDateValue(Date.now())}
          actions={{ updateAccount: updateSeedingAccount, updateBoard: updateSeedingBoard }} />
      )}
    </div>
  );
}
