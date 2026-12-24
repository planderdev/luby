/**
 * 알림 목록 묶기 (2026-12-24).
 * 검수 지연 경보·다이제스트·리마인더처럼 같은 안내가 되풀이되는 알림은 (type, link) 가 같으면 한 줄로 묶고
 * 가장 최근 것을 대표로 보여 준다. 응모·선정처럼 건마다 내용이 다른 알림은 한 건씩 그대로 둔다.
 * 순수 함수 — 서버·클라이언트·테스트에서 같이 쓴다.
 */
import { isRepeatingNotice } from "@/lib/notification-categories";

export type NotificationRow = {
  id: string;
  type: string | null;
  title: string;
  body: string | null;
  link: string | null;
  read_at: string | null;
  created_at: string;
};

export type NotificationEntry<T extends NotificationRow = NotificationRow> = {
  /** 대표 알림 — 묶음에서는 가장 최근 것 */
  latest: T;
  /** 묶인 알림 수 (1 이면 묶음이 아님) */
  count: number;
  /** 그중 안 읽은 수 */
  unread: number;
  /** 묶음이면 읽음 처리에 쓰는 키, 아니면 null */
  group: { type: string; link: string | null } | null;
};

/** rows 는 최신순으로 받는다. 결과 순서는 각 줄의 대표(최신) 알림 순서 그대로. */
export function groupNotifications<T extends NotificationRow>(rows: T[], limit = 50): NotificationEntry<T>[] {
  const out: NotificationEntry<T>[] = [];
  const groups = new Map<string, NotificationEntry<T>>();
  for (const row of rows) {
    const unread = row.read_at ? 0 : 1;
    if (row.type && isRepeatingNotice(row.type)) {
      const key = `${row.type}\u0000${row.link ?? ""}`;
      const hit = groups.get(key);
      if (hit) {
        hit.count += 1;
        hit.unread += unread;
        continue;
      }
      const entry: NotificationEntry<T> = { latest: row, count: 1, unread, group: { type: row.type, link: row.link } };
      groups.set(key, entry);
      out.push(entry);
    } else {
      out.push({ latest: row, count: 1, unread, group: null });
    }
  }
  return out.slice(0, limit);
}
