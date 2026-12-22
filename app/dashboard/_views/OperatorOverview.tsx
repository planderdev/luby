import Link from "next/link";
import { ArrowRight, Users, ShieldCheck, Banknote, Megaphone, MailWarning, Hourglass } from "lucide-react";
import { TodoList, type TodoItem } from "@/components/dashboard/TodoList";

/** 광고주가 선정 기한을 넘기도록 답하지 않은 응모가 있는 캠페인 (operator_waiting_applications) */
export type WaitingCampaign = {
  campaignId: string;
  title: string;
  advertiserId: string;
  advertiserName: string;
  /** 광고주가 마지막으로 로그인한 지 며칠 — 한 번도 안 들어왔으면 null */
  advertiserLastSeenDays: number | null;
  waiting: number;
  oldestWaitDays: number;
};

const lastSeenText = (days: number | null) => (days === null ? "접속 기록 없음" : days === 0 ? "오늘 접속" : `${days}일 전 접속`);

export function OperatorOverview({
  name,
  pendingUsersCount,
  pendingCampaignsCount,
  pendingWithdrawals,
  openCampaigns,
  dormantCount = 0,
  noChannelCount = 0,
  unconfirmedCount = 0,
  waitingCampaigns = [],
}: {
  name: string;
  pendingUsersCount: number;
  pendingCampaignsCount: number;
  pendingWithdrawals: number;
  openCampaigns: number;
  /** 초대만 되고 한 번도 로그인하지 않은 실계정 수 (데모 제외) */
  dormantCount?: number;
  /** 채널 미등록으로 검수할 수 없는 승인 대기 크리에이터 수 — 처리 대기에 세지 않고 안내만 */
  noChannelCount?: number;
  /** 이메일 미인증 승인 대기 크리에이터 수 — 로그인·승인이 불가하므로 처리 대기에서 제외, 인증 리마인더가 자동 발송 */
  unconfirmedCount?: number;
  /** 선정 기한(응모·모집 마감 후 7일)을 넘긴 대기 응모가 있는 캠페인 — 오래 기다린 순 */
  waitingCampaigns?: WaitingCampaign[];
}) {
  const waitingTotal = waitingCampaigns.reduce((sum, w) => sum + w.waiting, 0);
  const totalPending = pendingUsersCount + pendingCampaignsCount + pendingWithdrawals + dormantCount + waitingTotal;

  const todoItems: TodoItem[] = [
    {
      key: "users",
      count: pendingUsersCount,
      label: `크리에이터 ${pendingUsersCount}명이 가입 승인을 기다려요`,
      hint: "채널 URL이 실제 프로필인지 확인하고 승인하면 응모를 시작할 수 있어요",
      href: "/dashboard/operator/users",
      cta: "승인하기",
      tone: "accent",
      icon: <Users className="size-5" />,
    },
    {
      key: "campaigns",
      count: pendingCampaignsCount,
      label: `캠페인 ${pendingCampaignsCount}개가 검수를 기다려요`,
      hint: "승인하면 즉시 크리에이터에게 노출돼요",
      href: "/dashboard/operator/campaigns",
      cta: "검수하기",
      tone: "warning",
      icon: <ShieldCheck className="size-5" />,
    },
    {
      key: "withdrawals",
      count: pendingWithdrawals,
      label: `정산 요청 ${pendingWithdrawals}건이 처리를 기다려요`,
      hint: "계좌 확인 후 지급 처리하거나 반려하세요",
      href: "/dashboard/operator/withdrawals",
      cta: "정산하기",
      tone: "danger",
      icon: <Banknote className="size-5" />,
    },
    {
      key: "waiting",
      count: waitingTotal,
      label: `응모 ${waitingTotal}건이 선정 기한을 넘겨 기다리고 있어요`,
      hint: "광고주가 답하지 않는 캠페인이에요. 연락하거나 대신 선정해 주세요",
      href: "#waiting-applications",
      cta: "확인하기",
      tone: "warning",
      icon: <Hourglass className="size-5" />,
    },
    {
      key: "dormant",
      count: dormantCount,
      label: `${dormantCount}명이 초대 후 한 번도 들어오지 않았어요`,
      hint: "초대 메일을 다시 보내면 비밀번호를 정하고 바로 시작할 수 있어요",
      href: "/dashboard/operator/users?filter=never",
      cta: "다시 초대하기",
      tone: "accent",
      icon: <MailWarning className="size-5" />,
    },
  ];

  return (
    <div>
      <header>
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">운영자 대시보드</p>
        <h1 className="display mt-2 text-3xl font-semibold lg:text-4xl">
          {name}님,{" "}
          {totalPending > 0 ? `처리할 작업 ${totalPending}건이 있어요.` : "밀린 작업이 없어요."}
        </h1>
      </header>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <ActionCard
          icon={<Megaphone className="size-5" />}
          label="모집중 캠페인"
          value={openCampaigns.toString()}
          href="/dashboard/operator/campaigns?status=open"
          cta="전체 보기"
        />
        <ActionCard
          icon={<ShieldCheck className="size-5" />}
          label="플랫폼 통계"
          value="→"
          href="/dashboard/operator/stats"
          cta="열기"
        />
      </div>

      <TodoList items={todoItems} title="처리 대기" />

      {waitingCampaigns.length > 0 && (
        <section id="waiting-applications" className="mt-10 scroll-mt-24">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-semibold tracking-tight">선정이 밀린 응모</h2>
            <span className="shrink-0 text-xs text-muted-foreground">
              캠페인 {waitingCampaigns.length}개 · 응모 {waitingTotal}건
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            응모(기간 모집은 모집 마감) 뒤 7일이 지나도록 광고주가 선정하지 않은 응모예요. 광고주에게는 7일마다 선정 안내가 가고 있어요. 광고주에게 직접 연락하거나, 캠페인 화면의 운영자 강제 매칭으로 대신 선정할 수 있어요.
          </p>
          <ul className="mt-4 divide-y divide-border rounded-2xl glass-card">
            {waitingCampaigns.map((w) => (
              <li key={w.campaignId} className="flex flex-wrap items-center gap-x-5 gap-y-2 px-5 py-4">
                <div className="min-w-0 flex-1 basis-64">
                  <Link
                    href={`/dashboard/campaigns/${w.campaignId}#operator-waiting`}
                    className="block truncate text-sm font-medium underline-offset-4 hover:underline"
                  >
                    {w.title}
                  </Link>
                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    <Link href={`/dashboard/operator/users/${w.advertiserId}`} className="underline-offset-2 hover:text-foreground hover:underline">
                      {w.advertiserName}
                    </Link>
                    {" · 광고주 "}
                    {lastSeenText(w.advertiserLastSeenDays)}
                  </p>
                </div>
                <div className="flex w-full items-center justify-between gap-5 sm:w-auto">
                  <div className="sm:text-right">
                    <div className="text-sm font-semibold">응모 {w.waiting}건</div>
                    <div className="mt-0.5 text-xs text-muted-foreground">최장 {w.oldestWaitDays}일째 대기</div>
                  </div>
                  <Link
                    href={`/dashboard/campaigns/${w.campaignId}#operator-waiting`}
                    className="group inline-flex shrink-0 items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                  >
                    캠페인 열기
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {(noChannelCount > 0 || unconfirmedCount > 0) && (
        <p className="mt-4 text-sm text-muted-foreground">
          {noChannelCount > 0 && <>채널 미등록 크리에이터 {noChannelCount}명은 검수할 채널이 없어 처리 대기에서 뺐어요. 매일 아침 채널 등록 안내가 자동 발송되고, 채널을 등록하면 여기에 나타나요. </>}
          {unconfirmedCount > 0 && <>이메일 미인증 {unconfirmedCount}명은 인증 전이라 로그인·승인이 불가해 처리 대기에서 뺐어요(가입 24시간 뒤 인증 리마인더 자동 발송, 미로그인 탭에서 일괄 재발송 가능). </>}
          {" "}
          <Link
            href="/dashboard/operator/users?filter=pending"
            className="font-medium text-foreground underline underline-offset-4"
          >
            회원 관리에서 보기
          </Link>
        </p>
      )}
    </div>
  );
}

function ActionCard({
  icon,
  label,
  value,
  href,
  cta,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href: string;
  cta: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-6 rounded-3xl glass-card p-6 transition-colors hover:bg-muted/50"
    >
      <span className="flex size-12 items-center justify-center rounded-2xl bg-accent-soft text-accent-ink">
        {icon}
      </span>
      <div className="flex-1">
        <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{label}</div>
        <div className="display mt-2 text-3xl font-semibold">{value}</div>
      </div>
      <span className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground group-hover:text-foreground">
        {cta}
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
