import { redirect } from "next/navigation";
import { Bell } from "lucide-react";
import { getCurrentProfile } from "@/lib/supabase/queries";
import { createClient } from "@/lib/supabase/server";
import { MarkAllReadButton } from "./MarkAllReadButton";
import { NotificationList, type NotificationItem } from "./NotificationList";
import { getAppLocale } from "@/lib/i18n/app-locale";
import { dashboardDict } from "@/lib/i18n/app/dashboard";
import { localizeNotification } from "@/lib/notifications/localize";
import { groupNotifications } from "@/lib/notifications/group";

export async function generateMetadata() {
  const locale = await getAppLocale();
  const t = dashboardDict[locale].notifications.metaTitle;
  return { title: locale === "ko" ? t : { absolute: `${t} — Luby AI` } };
}

type T = (typeof dashboardDict)["ko"]["notifications"];
function timeAgo(iso: string, t: T): string {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return t.justNow;
  if (min < 60) return t.minutesAgo(min);
  const hr = Math.floor(min / 60);
  if (hr < 24) return t.hoursAgo(hr);
  const day = Math.floor(hr / 24);
  if (day < 7) return t.daysAgo(day);
  return new Date(iso).toLocaleDateString(t.dateLocale, { timeZone: "Asia/Seoul" });
}

export default async function NotificationsPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const supabase = await createClient();
  // 크리에이터는 화면 언어로(알림 문구도 localizeNotification 으로 변환), 광고주·운영자는 한국어
  const locale = profile.role === "influencer" ? await getAppLocale({ profileLocale: profile.locale }) : "ko";
  const t = dashboardDict[locale].notifications;
  // 반복 안내(검수 지연·다이제스트·리마인더)를 한 줄로 묶어도 50줄을 채울 수 있게 넉넉히 받는다.
  // 안 읽은 수는 받아 온 범위가 아니라 전체를 센다(벨 숫자와 같게).
  const [{ data: notifications }, { count: unreadTotal }] = await Promise.all([
    supabase
      .from("notifications")
      .select("id, type, title, body, link, read_at, created_at")
      .eq("user_id", profile.id)
      .order("created_at", { ascending: false })
      .limit(200),
    supabase.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", profile.id).is("read_at", null),
  ]);

  const unreadCount = unreadTotal ?? (notifications ?? []).filter((n) => !n.read_at).length;

  const items: NotificationItem[] = groupNotifications(notifications ?? []).map((entry) => {
    const n = localizeNotification(entry.latest, locale);
    return {
      key: entry.group ? `${entry.group.type}|${entry.group.link ?? ""}|${n.id}` : n.id,
      title: n.title,
      body: n.body,
      link: n.link,
      time: timeAgo(n.created_at, t),
      unread: entry.unread > 0,
      countLabel: entry.count > 1 ? t.sameCount(entry.count) : null,
      target: entry.group ?? { id: n.id },
    };
  });

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display text-3xl font-semibold lg:text-4xl">{t.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {unreadCount > 0 ? t.unread(unreadCount) : t.allRead}
          </p>
        </div>
        {unreadCount > 0 && <MarkAllReadButton label={t.markAll} />}
      </div>

      {items.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-border bg-background p-10 text-center">
          <Bell className="mx-auto size-8 text-muted-foreground" />
          <p className="mt-3 text-sm text-muted-foreground">
            {t.empty}
          </p>
        </div>
      ) : (
        <NotificationList items={items} />
      )}
    </div>
  );
}
