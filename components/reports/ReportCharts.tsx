import type { ReactNode } from "react";

/**
 * 결과 보고서용 차트 부품 — 라이브러리 없이 HTML/CSS 로 그린다(서버 컴포넌트, 인쇄·PDF 에서도 그대로).
 *
 * 규칙
 *  - 표식 색은 한 가지(라이트 #E30080 · 다크 #FF2AA7, 두 바탕 모두 대비 3:1 이상 검증). 글자는 색을 입지 않는다.
 *  - 막대는 가늘게(24px 이하), 값 쪽 끝만 4px 둥글게, 기준선 쪽은 각지게. 막대 사이는 2px.
 *  - 값은 막대 끝에 숫자 하나만. 그 밖의 정보는 툴팁과 아래 표가 맡는다(툴팁이 없어도 모든 값을 읽을 수 있어야 한다).
 *  - 값이 없으면 0 이 아니라 '미측정'으로 적는다.
 */
export const MARK = "bg-accent-strong dark:bg-accent [print-color-adjust:exact] [-webkit-print-color-adjust:exact]";

export function Unmeasured({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full border border-border px-2 py-0.5 text-[11px] font-medium leading-none text-muted-foreground ${className}`}>
      미측정
    </span>
  );
}

/** 마우스·키보드 포커스에 뜨는 말풍선 — 부모에 `group relative` 가 있어야 한다. 인쇄에서는 숨긴다 */
function Tip({ children, align = "center" }: { children: ReactNode; align?: "left" | "center" | "right" }) {
  const pos = align === "left" ? "left-0" : align === "right" ? "right-0" : "left-1/2 -translate-x-1/2";
  return (
    <span
      role="tooltip"
      className={`pointer-events-none absolute bottom-full z-10 mb-1.5 hidden whitespace-nowrap rounded-lg bg-foreground px-2.5 py-1.5 text-left text-[11px] font-normal leading-snug text-background shadow-lg group-hover:block group-focus-visible:block print:!hidden ${pos}`}
    >
      {children}
    </span>
  );
}

export type ColumnDatum = {
  key: string;
  /** 축 아래 글자 (예: 7월) */
  label: string;
  /** null 이면 미측정 — 막대 없이 '–' */
  value: number | null;
  /** 읽어 주는 문장 (예: 2026년 7월 게시 7건) */
  title: string;
  tip: ReactNode;
};

/**
 * 세로 막대 — 월별 추이용. 여러 채널을 나란히 놓을 때는 같은 max 를 넘겨 눈금을 맞춘다.
 * 막대가 8개 이하면 모든 값에, 넘으면 가장 큰 값과 마지막 값에만 숫자를 단다.
 */
export function ColumnChart({
  data,
  max,
  height = 112,
  showAxis = true,
  format,
}: {
  data: ColumnDatum[];
  max: number;
  height?: number;
  showAxis?: boolean;
  format: (n: number) => string;
}) {
  const top = Math.max(max, 1);
  const labelAll = data.length <= 8;
  let peak = -1;
  data.forEach((d, i) => {
    if (d.value != null && (peak < 0 || d.value > (data[peak].value ?? 0))) peak = i;
  });
  // 막대가 몇 개뿐이면 칸 너비를 묶어 막대끼리 가까이 둔다 — 넓은 칸에 흩어지면 높이를 견주기 어렵다
  const maxWidth = data.length <= 3 ? data.length * 112 : undefined;
  return (
    <div className="break-inside-avoid" style={{ maxWidth }}>
      <div className="flex items-end gap-0.5" style={{ height }}>
        {data.map((d, i) => {
          const show = d.value == null || labelAll || i === peak || i === data.length - 1;
          return (
            <div
              key={d.key}
              role="img"
              tabIndex={0}
              aria-label={d.title}
              className="group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end rounded-sm outline-none focus-visible:ring-1 focus-visible:ring-accent"
            >
              <span className={`mb-1 block h-3 text-[11px] leading-3 tabular-nums ${d.value ? "text-foreground" : "text-muted-foreground"}`}>
                {d.value == null ? "–" : show ? format(d.value) : ""}
              </span>
              {d.value != null && d.value > 0 && (
                <span
                  className={`block w-full max-w-[24px] rounded-t-[4px] ${MARK} group-hover:opacity-75 group-focus-visible:opacity-75`}
                  style={{ height: `calc((100% - 16px) * ${(d.value / top).toFixed(4)})`, minHeight: 2 }}
                />
              )}
              <Tip align={i === 0 ? "left" : i === data.length - 1 && data.length > 1 ? "right" : "center"}>{d.tip}</Tip>
            </div>
          );
        })}
      </div>
      <div className="h-px bg-border [print-color-adjust:exact]" />
      {showAxis && (
        <div className="mt-1 flex gap-0.5" aria-hidden>
          {data.map((d) => (
            <span key={d.key} className="min-w-0 flex-1 truncate text-center text-[11px] leading-4 text-muted-foreground">{d.label}</span>
          ))}
        </div>
      )}
    </div>
  );
}

export type BarDatum = {
  key: string;
  label: ReactNode;
  /** 이름 아래 작은 글씨 (채널·게시일 등) */
  sub?: string;
  /** null 이면 미측정 */
  value: number | null;
  /** 마우스를 올렸을 때 보이는 한 줄 */
  title?: string;
};

/** 가로 막대 — 채널 비교·게시물 순위용. 모든 막대가 같은 기준선에서 시작하고, 값은 막대 끝에 적는다 */
export function BarList({
  data,
  max,
  format,
  labelClass = "[--lw:6.5rem]",
}: {
  data: BarDatum[];
  max: number;
  format: (n: number) => string;
  /** 이름표 칸 너비 — `--lw` 를 정하는 클래스 (예: "[--lw:7rem] sm:[--lw:9.5rem]") */
  labelClass?: string;
}) {
  const top = Math.max(max, 1);
  return (
    <ul className={`space-y-2 ${labelClass}`}>
      {data.map((d) => (
        <li key={d.key} title={d.title} className="grid items-center gap-x-3 break-inside-avoid" style={{ gridTemplateColumns: "minmax(0, var(--lw)) minmax(0, 1fr)" }}>
          <div className="min-w-0 text-sm leading-tight">
            <div className="truncate">{d.label}</div>
            {d.sub && <div className="truncate text-[11px] text-muted-foreground">{d.sub}</div>}
          </div>
          <div className="flex min-h-5 min-w-0 items-center gap-2 border-l border-border">
            {d.value == null ? (
              <Unmeasured className="ml-2" />
            ) : (
              <>
                {d.value > 0 && <span className={`block h-2.5 shrink-0 rounded-r-[4px] ${MARK}`} style={{ width: `calc((100% - 3.75rem) * ${(d.value / top).toFixed(4)})`, minWidth: 2 }} />}
                <span className={`text-xs tabular-nums ${d.value > 0 ? "" : "pl-2 text-muted-foreground"}`}>{format(d.value)}</span>
              </>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** 측정 범위 — 전체 게시물 가운데 값이 적힌 건수. 한 건도 없으면 빈 회색 트랙 */
export function CoverageMeter({ measured, of }: { measured: number; of: number }) {
  const p = of > 0 ? Math.min(100, Math.round((measured / of) * 100)) : 0;
  return (
    <div className="flex items-center gap-2">
      <span
        role="img"
        aria-label={`게시물 ${of}건 중 ${measured}건에 값이 있습니다`}
        className={`block h-1.5 w-full min-w-8 max-w-[7rem] overflow-hidden rounded-full [print-color-adjust:exact] [-webkit-print-color-adjust:exact] ${measured > 0 ? "bg-accent-soft" : "bg-muted"}`}
      >
        {measured > 0 && <span className={`block h-full rounded-full ${MARK}`} style={{ width: `${p}%` }} />}
      </span>
      <span className="whitespace-nowrap text-xs tabular-nums text-muted-foreground">{measured}/{of}건</span>
    </div>
  );
}
