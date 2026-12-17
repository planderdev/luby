import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getCurrentProfile } from "@/lib/supabase/queries";
import { createClient } from "@/lib/supabase/server";
import { asUuid } from "@/lib/query-params";
import { kstDateValue } from "@/lib/kst";
import { ListLoadError } from "@/components/dashboard/ListLoadError";
import { SeedingBoardView } from "@/components/seeding/SeedingBoardView";
import type { SeedingAccount, SeedingBoard } from "@/lib/seeding/types";
import { addSeedingAccounts, deleteSeedingAccount, updateSeedingAccount, updateSeedingBoard } from "../actions";

export const metadata = { title: "시딩 관리" };

export default async function SeedingBoardPage({ params }: { params: Promise<{ id: string }> }) {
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
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://luby.im").replace(/\/$/, "");

  return (
    <div>
      <Link href="/dashboard/operator/seeding" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> 시딩 관리
      </Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <h1 className="display break-keep text-3xl font-semibold lg:text-4xl">{board.title}</h1>
        <Link href={`/dashboard/operator/seeding/${board.id}/messages`} className="rounded-full border border-border bg-background px-4 py-2 text-sm font-medium hover:bg-muted">메시지 관리</Link>
      </div>
      {error ? (
        <div className="mt-6"><ListLoadError label="계정" /></div>
      ) : (
        <SeedingBoardView
          board={board as unknown as SeedingBoard}
          accounts={(accounts ?? []) as unknown as SeedingAccount[]}
          today={kstDateValue(Date.now())}
          siteUrl={siteUrl}
          actions={{ updateAccount: updateSeedingAccount, updateBoard: updateSeedingBoard, addAccounts: addSeedingAccounts, deleteAccount: deleteSeedingAccount }}
        />
      )}
    </div>
  );
}
