/**
 * 알림 읽음 처리 — 브라우저에서 호출 (2026-12-24).
 * DB 함수 mark_notifications_read 가 본인 알림만, 서버 시각으로 read_at 을 채운다.
 * 읽음 처리 뒤에는 창 이벤트로 알려 화면에 떠 있는 벨들이 숫자를 다시 센다
 * (Realtime 이 끊겨 있어도 숫자가 맞도록).
 */
import { createClient } from "@/lib/supabase/client";

export const NOTIFICATIONS_CHANGED = "luby:notifications-changed";

/** 한 건(id) 또는 같은 안내 묶음(type + link) */
export type ReadTarget = { id: string } | { type: string; link: string | null };

function announce() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED));
}

/** 읽음 처리된 건수. 실패하면 0 (화면 이동을 막지 않도록 오류는 던지지 않는다). */
export async function markNotificationsRead(target: ReadTarget): Promise<number> {
  const supabase = createClient();
  const args = "id" in target ? { p_id: target.id } : { p_type: target.type, ...(target.link === null ? {} : { p_link: target.link }) };
  const { data, error } = await supabase.rpc("mark_notifications_read", args);
  if (error || typeof data !== "number") return 0;
  if (data > 0) announce();
  return data;
}

/**
 * 이 경로를 열었을 때 '화면 방문 읽음 처리'를 보낼지.
 * 대시보드 안의 화면만 대상이고, 알림 목록 화면은 뺀다(목록을 연 것만으로 전부 읽음이 되면 안 되므로).
 */
export function isAutoReadPath(pathname: string | null | undefined): pathname is string {
  if (!pathname) return false;
  if (pathname !== "/dashboard" && !pathname.startsWith("/dashboard/")) return false;
  return pathname !== "/dashboard/notifications";
}

/** 지금 연 화면(pathname)을 가리키는 알림을 읽음 처리한다. */
export async function markNotificationsReadForPath(pathname: string): Promise<number> {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("mark_notifications_read", { p_path: pathname });
  if (error || typeof data !== "number") return 0;
  if (data > 0) announce();
  return data;
}
