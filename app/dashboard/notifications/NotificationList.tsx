"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { markNotificationsRead, type ReadTarget } from "@/lib/notifications/read";

export type NotificationItem = {
  /** 줄을 구분하는 키 — 묶음은 대표(최신) 알림 id 를 포함해, 새 알림이 오면 키가 바뀐다 */
  key: string;
  title: string;
  body: string | null;
  link: string | null;
  time: string;
  unread: boolean;
  /** 같은 안내가 여러 건 묶였을 때만 (예: "같은 알림 12건") */
  countLabel: string | null;
  target: ReadTarget;
};

// 이 세션에서 읽음 처리한 줄. 알림을 눌러 이동했다가 뒤로 돌아오면 브라우저가 옛 화면을 복원하는데,
// 그때도 읽은 줄이 읽음으로 보이도록 컴포넌트 밖(모듈)에 둔다.
const readHere = new Set<string>();

export function NotificationList({ items }: { items: NotificationItem[] }) {
  const router = useRouter();
  const [, bump] = useState(0);

  function markRead(item: NotificationItem) {
    if (!item.unread || readHere.has(item.key)) return;
    readHere.add(item.key);
    bump((n) => n + 1);
    // 링크가 있으면 기다리지 않고 이동한다. 링크가 없는 알림은 처리 뒤 목록(상단 건수)을 다시 받는다.
    void markNotificationsRead(item.target).then(() => {
      if (!item.link) router.refresh();
    });
  }

  return (
    <div className="mt-8 space-y-2">
      {items.map((item) => {
        const unread = item.unread && !readHere.has(item.key);
        const inner = (
          <div
            className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-colors ${
              unread ? "border-accent/30 bg-accent-soft/30 hover:bg-accent-soft/50" : "border-border bg-background"
            }`}
          >
            {unread && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-accent" />}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-sm font-semibold">{item.title}</span>
                <span className="flex shrink-0 items-baseline gap-2 text-[11px] text-muted-foreground">
                  {item.countLabel && (
                    <span className="rounded-full border border-border bg-background px-2 py-0.5 font-medium">{item.countLabel}</span>
                  )}
                  {item.time}
                </span>
              </div>
              {item.body && <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.body}</p>}
            </div>
          </div>
        );
        if (item.link) {
          return (
            <Link key={item.key} href={item.link} onClick={() => markRead(item)} className="block">
              {inner}
            </Link>
          );
        }
        // 이동할 곳이 없는 알림: 안 읽었으면 눌러서 읽음 처리
        return unread ? (
          <button key={item.key} type="button" onClick={() => markRead(item)} className="block w-full">
            {inner}
          </button>
        ) : (
          <div key={item.key}>{inner}</div>
        );
      })}
    </div>
  );
}
