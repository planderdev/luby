import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { normalizeHandle } from "@/lib/seeding/import";
import { kstDateValue } from "@/lib/kst";

/**
 * 시딩 구글 폼 연동 — 폼의 Apps Script(onFormSubmit)가 제출 직후 부른다.
 * 받는 값은 인스타그램 아이디·폼 종류·받을 요일·루비 가입 여부(본인 답)뿐이다. 주소·연락처·계좌·주민번호는 구글 폼 응답에만 남고 루비로 오지 않는다.
 * 같은 아이디의 진행 중인 계정(완료·보류 제외)에 "양식 받음"을 표시하고 해당 단계 체크를 켠다.
 */
const CHECKS = { ship: ["2-0", "2-1", "2-2"], settle: ["6-1"] } as const;

function sameSecret(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function POST(req: Request) {
  const secret = process.env.SEEDING_FORM_SECRET;
  let body: { secret?: unknown; form?: unknown; handle?: unknown; days?: unknown; joined?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: "bad json" }, { status: 400 }); }
  if (!secret || typeof body.secret !== "string" || !sameSecret(body.secret, secret)) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  const form = body.form === "ship" || body.form === "settle" ? body.form : null;
  const handle = normalizeHandle(typeof body.handle === "string" ? body.handle : "");
  if (!form || !handle) return NextResponse.json({ ok: false, error: "form, handle 이 필요합니다" }, { status: 400 });
  const days = typeof body.days === "string" ? body.days.replace(/[^가-힣,\s]/g, "").trim().slice(0, 40) : "";

  const joined = form === "ship" && typeof body.joined === "boolean" ? body.joined : null;

  const admin = getAdminSupabase();
  const { data: rows, error } = await admin
    .from("seeding_accounts")
    .select("id, sent, checks, memo")
    .eq("handle", handle)
    .is("hold", null)
    .lt("step", 7)
    .order("updated_at", { ascending: false })
    .limit(5);
  if (error) return NextResponse.json({ ok: false, error: "db" }, { status: 500 });
  if (!rows || rows.length === 0) return NextResponse.json({ ok: true, matched: 0 });

  const today = kstDateValue(Date.now());
  for (const r of rows) {
    const checks = { ...(r.checks as Record<string, boolean>) };
    for (const k of CHECKS[form]) checks[k] = true;
    const note = form === "ship" && days ? `받을 요일(폼): ${days}` : "";
    const memo = note && !r.memo.includes(note) ? (r.memo ? `${r.memo}\n${note}` : note) : r.memo;
    const sent: Record<string, string> = { ...(r.sent as Record<string, string>), [`form-${form}`]: today };
    if (joined !== null) {
      delete sent["luby-yes"];
      delete sent["luby-no"];
      sent[joined ? "luby-yes" : "luby-no"] = today;
    }
    await admin.from("seeding_accounts").update({ sent, checks, memo }).eq("id", r.id);
  }
  return NextResponse.json({ ok: true, matched: rows.length });
}
