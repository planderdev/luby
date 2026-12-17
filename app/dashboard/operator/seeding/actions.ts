"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { dbErrorWith } from "@/lib/db-errors";
import { asUuid } from "@/lib/query-params";
import { normalizeHandle, type SeedingImportRow } from "@/lib/seeding/import";
import { COMMON_DEFAULTS, COMMON_FIELDS, CUSTOM_ID, SEEDING_MESSAGES, type CustomTemplate } from "@/lib/seeding/messages";
import type { Json } from "@/lib/database.types";
import type { SeedingAccount, SeedingBoard } from "@/lib/seeding/types";

/** 시딩 관리 서버 액션 — 승인된 운영자만. RLS(is_operator)가 DB 층에서 한 번 더 지킨다. */
const ACCOUNT_COLS =
  "id, handle, name, call_name, is_paid, followers, category, contact, price, care, offer_text, step, hold, sent, checks, next_contact, fee, post_date, ship_date, tracking, link_url, post_url, memo, updated_at";
const PATH = "/dashboard/operator/seeding";
const DATE = /^\d{4}-\d{2}-\d{2}$/;
type Fail = { ok: false; error: string };

async function guard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false as const, error: "로그인이 필요합니다." };
  const { data: me } = await supabase.from("profiles").select("role, approved").eq("id", user.id).maybeSingle();
  if (me?.role !== "operator" || !me.approved) return { ok: false as const, error: "운영자만 사용할 수 있습니다." };
  return { ok: true as const, supabase, userId: user.id };
}

export async function createSeedingBoard(title: string, businessName: string): Promise<{ ok: true; id: string } | Fail> {
  const g = await guard();
  if (!g.ok) return g;
  const t = title.trim().slice(0, 120);
  if (!t) return { ok: false, error: "보드 이름을 입력해 주세요." };
  const { data, error } = await g.supabase
    .from("seeding_boards")
    .insert({ title: t, business_name: businessName.trim().slice(0, 120), owner_id: g.userId, common: COMMON_DEFAULTS })
    .select("id")
    .single();
  if (error) return { ok: false, error: dbErrorWith("보드를 만들지 못했습니다", error) };
  revalidatePath(PATH);
  return { ok: true, id: data.id };
}

export type BoardPatch = {
  is_public?: boolean;
  rotate?: boolean;
  common?: { key: string; value: string };
  copy?: { key: string; value: string };
  /** 새 멘트 추가·수정(같은 id 면 수정) 또는 삭제 */
  template?: { op: "upsert"; value: CustomTemplate } | { op: "delete"; id: string };
};
const COPY_KEYS = new Set(SEEDING_MESSAGES.flatMap((m) => (m.paidText ? [`${m.id}-paid`, `${m.id}-trial`] : [m.id])));

type BoardFields = Pick<SeedingBoard, "token" | "is_public" | "common" | "copies" | "templates">;
function cleanTemplate(t: CustomTemplate): CustomTemplate | string {
  if (!t || !CUSTOM_ID.test(t.id)) return "멘트를 찾을 수 없습니다.";
  const when = String(t.when ?? "").trim().slice(0, 60), text = String(t.text ?? "").trim().slice(0, 4000);
  if (!when) return "언제 보내는 멘트인지 적어 주세요.";
  if (!text) return "멘트 내용을 적어 주세요.";
  if (!Number.isInteger(t.step) || t.step < 0 || t.step > 6) return "단계를 골라 주세요.";
  const kind = t.kind === "paid" || t.kind === "trial" ? t.kind : "both";
  const wait = Number.isInteger(t.wait) && t.wait >= 0 && t.wait <= 60 ? t.wait : 0;
  return { id: t.id, step: t.step, kind, when, hint: String(t.hint ?? "").trim().slice(0, 60), wait, text };
}

export async function updateSeedingBoard(boardId: string, patch: BoardPatch): Promise<{ ok: true; board: BoardFields } | Fail> {
  const g = await guard();
  if (!g.ok) return g;
  const id = asUuid(boardId);
  if (!id) return { ok: false, error: "보드를 찾을 수 없습니다." };
  const { data: cur } = await g.supabase.from("seeding_boards").select("common, copies, templates").eq("id", id).maybeSingle();
  if (!cur) return { ok: false, error: "보드를 찾을 수 없습니다." };
  const next: { is_public?: boolean; token?: string; common?: Json; copies?: Json; templates?: Json } = {};
  if (typeof patch.is_public === "boolean") next.is_public = patch.is_public;
  if (patch.rotate) next.token = crypto.randomUUID();
  if (patch.common && COMMON_FIELDS.some((f) => f.key === patch.common!.key))
    next.common = { ...(cur.common as Record<string, string>), [patch.common.key]: patch.common.value.trim().slice(0, 500) };
  if (patch.copy && COPY_KEYS.has(patch.copy.key)) {
    const copies = { ...(cur.copies as Record<string, string>) };
    const v = patch.copy.value.trim().slice(0, 4000);
    if (v) copies[patch.copy.key] = v;
    else delete copies[patch.copy.key];
    next.copies = copies;
  }
  if (patch.template) {
    const list = ((cur.templates as CustomTemplate[] | null) ?? []).filter((t) => t && CUSTOM_ID.test(t.id));
    if (patch.template.op === "delete") {
      const del = patch.template.id;
      next.templates = list.filter((t) => t.id !== del);
    } else {
      const t = cleanTemplate(patch.template.value);
      if (typeof t === "string") return { ok: false, error: t };
      const at = list.findIndex((x) => x.id === t.id);
      if (at < 0 && list.length >= 60) return { ok: false, error: "새 멘트는 60개까지 만들 수 있습니다." };
      next.templates = at < 0 ? [...list, t] : list.map((x, i) => (i === at ? t : x));
    }
  }
  if (Object.keys(next).length === 0) return { ok: false, error: "바꿀 내용이 없습니다." };
  const { data, error } = await g.supabase.from("seeding_boards").update(next).eq("id", id).select("token, is_public, common, copies, templates").single();
  if (error) return { ok: false, error: dbErrorWith("저장하지 못했습니다", error) };
  return { ok: true, board: data as unknown as BoardFields };
}

export type AccountPatch = {
  step?: number;
  hold?: "보류" | "거절" | null;
  next_contact?: string | null;
  sent?: { id: string; date: string };
  check?: { key: string; on: boolean };
  is_paid?: boolean;
  followers?: number | null;
} & Partial<Record<"post_date" | "ship_date", string | null>> &
  Partial<Record<TextField, string>>;
const TEXT_LIMIT = {
  name: 80, call_name: 80, category: 80, contact: 300, price: 80, care: 1000, offer_text: 4000,
  fee: 80, tracking: 200, link_url: 1000, post_url: 1000, memo: 4000,
} as const;
type TextField = keyof typeof TEXT_LIMIT;

export async function updateSeedingAccount(accountId: string, patch: AccountPatch): Promise<{ ok: true; account: SeedingAccount } | Fail> {
  const g = await guard();
  if (!g.ok) return g;
  const id = asUuid(accountId);
  if (!id) return { ok: false, error: "계정을 찾을 수 없습니다." };
  const { data: cur } = await g.supabase.from("seeding_accounts").select("sent, checks").eq("id", id).maybeSingle();
  if (!cur) return { ok: false, error: "계정을 찾을 수 없습니다. 다른 운영자가 지웠을 수 있어요." };

  const next: Record<string, unknown> = {};
  for (const [k, max] of Object.entries(TEXT_LIMIT) as [TextField, number][]) if (typeof patch[k] === "string") next[k] = patch[k]!.trim().slice(0, max);
  if (next.name === "") return { ok: false, error: "이름을 입력해 주세요." };
  for (const k of ["link_url", "post_url"] as const) if (next[k] && !/^https:\/\//.test(next[k] as string)) return { ok: false, error: "주소는 https:// 로 시작해야 합니다." };
  for (const k of ["next_contact", "post_date", "ship_date"] as const) if (patch[k] !== undefined) next[k] = patch[k] && DATE.test(patch[k]!) ? patch[k] : null;
  if (patch.step !== undefined && Number.isInteger(patch.step) && patch.step >= 0 && patch.step <= 7) next.step = patch.step;
  if (patch.hold !== undefined) next.hold = patch.hold === "보류" || patch.hold === "거절" ? patch.hold : null;
  if (typeof patch.is_paid === "boolean") next.is_paid = patch.is_paid;
  if (patch.followers !== undefined) next.followers = patch.followers != null && Number.isInteger(patch.followers) && patch.followers >= 0 && patch.followers < 2e9 ? patch.followers : null;
  if (patch.sent && (SEEDING_MESSAGES.some((m) => m.id === patch.sent!.id) || CUSTOM_ID.test(patch.sent.id)) && DATE.test(patch.sent.date)) next.sent = { ...(cur.sent as object), [patch.sent.id]: patch.sent.date };
  const checks = { ...(cur.checks as Record<string, boolean>) };
  if (patch.check && /^[0-6]-[0-9]$/.test(patch.check.key)) checks[patch.check.key] = !!patch.check.on;
  if (patch.sent?.id === "s1-offer") checks["0-0"] = true;
  if (patch.check || patch.sent?.id === "s1-offer") next.checks = checks;
  if (Object.keys(next).length === 0) return { ok: false, error: "바꿀 내용이 없습니다." };

  const { data, error } = await g.supabase.from("seeding_accounts").update(next as never).eq("id", id).select(ACCOUNT_COLS).single();
  if (error) return { ok: false, error: dbErrorWith("저장하지 못했습니다", error) };
  return { ok: true, account: data as unknown as SeedingAccount };
}

/** 계정 추가 — 이미 있는 아이디는 건드리지 않고 새 계정만 넣는다 */
export async function addSeedingAccounts(boardId: string, rows: SeedingImportRow[]): Promise<{ ok: true; added: SeedingAccount[]; existing: number } | Fail> {
  const g = await guard();
  if (!g.ok) return g;
  const id = asUuid(boardId);
  if (!id) return { ok: false, error: "보드를 찾을 수 없습니다." };
  if (!Array.isArray(rows) || rows.length === 0) return { ok: false, error: "추가할 계정이 없습니다." };
  if (rows.length > 300) return { ok: false, error: "한 번에 300개까지 추가할 수 있습니다." };
  const s = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");
  const clean = new Map<string, Record<string, unknown>>();
  for (const r of rows) {
    const handle = normalizeHandle(r.handle), name = s(r.name, 80);
    if (!handle || !name) return { ok: false, error: `계정 아이디나 이름이 올바르지 않습니다: ${s(r.handle, 40) || "빈 칸"}` };
    clean.set(handle, {
      board_id: id, handle, name, call_name: s(r.call_name, 80) || name, is_paid: !!r.is_paid,
      followers: Number.isInteger(r.followers) && r.followers! >= 0 && r.followers! < 2e9 ? r.followers : null,
      category: s(r.category, 80), contact: s(r.contact, 300), price: s(r.price, 80), care: s(r.care, 1000), offer_text: s(r.offer_text, 4000),
      hold: r.hold === "보류" || r.hold === "거절" ? r.hold : null,
      sent: r.contacted ? { "s1-offer": "시트" } : {}, checks: r.contacted ? { "0-0": true } : {},
    });
  }
  const { data, error } = await g.supabase
    .from("seeding_accounts")
    .upsert(Array.from(clean.values()) as never, { onConflict: "board_id,handle", ignoreDuplicates: true })
    .select(ACCOUNT_COLS);
  if (error) return { ok: false, error: dbErrorWith("계정을 추가하지 못했습니다", error) };
  const added = (data ?? []) as unknown as SeedingAccount[];
  return { ok: true, added, existing: clean.size - added.length };
}

export async function deleteSeedingAccount(accountId: string): Promise<{ ok: true } | Fail> {
  const g = await guard();
  if (!g.ok) return g;
  const id = asUuid(accountId);
  if (!id) return { ok: false, error: "계정을 찾을 수 없습니다." };
  const { error } = await g.supabase.from("seeding_accounts").delete().eq("id", id);
  if (error) return { ok: false, error: dbErrorWith("계정을 지우지 못했습니다", error) };
  return { ok: true };
}
