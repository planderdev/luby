import { CHANNEL_LABEL, normalizeChannelText } from "./review-channels";
import { monthKey } from "./review-report-month";

/**
 * 결과 보고서의 증빙 자료 — 플랫폼 통계 화면 캡처(샤오홍슈·따중디엔핑 등)의 규칙.
 * 편집 화면·서버 액션·공유 페이지의 이미지 주소가 같은 검사를 쓴다.
 *
 *  - 파일은 비공개 버킷 report-proofs/{보고서 id}/{uuid}.{확장자} 에 둔다. 공개 주소가 없다.
 *  - 설명·채널·달은 선택. 채널 "" = 채널 구분 없음, 달 "" = 달 구분 없음
 *  - 보고서를 받는 사람은 /r/<token>/proof/<id> 로만 본다(열람이 켜져 있을 때만)
 */
export const PROOF_BUCKET = "report-proofs";
/** 보고서 하나에 올릴 수 있는 장수 */
export const MAX_PROOFS = 30;
/** 저장되는 파일 한 장의 한도 — 버킷 한도와 같다(공유 페이지가 서버 함수로 내려주는 응답 한도 4.5MB 아래) */
export const MAX_PROOF_BYTES = 4 * 1024 * 1024;
/** 고를 수 있는 원본 한도 — 올리기 전에 브라우저가 줄인다 */
export const MAX_PROOF_SOURCE_BYTES = 20 * 1024 * 1024;
export const MAX_PROOF_CAPTION = 200;

const TYPE_EXT: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" };
const EXT_TYPE: Record<string, string> = { webp: "image/webp", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png" };
export const PROOF_TYPES = Object.keys(TYPE_EXT);

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const UUID_ONLY = new RegExp(`^${UUID}$`);
const PATH = new RegExp(`^(${UUID})/${UUID}[.](webp|jpg|jpeg|png)$`);

/** 올릴 파일의 경로 — 확장자는 파일 이름이 아니라 실제 형식(content type)에서 정한다. 형식이 맞지 않으면 null */
export function proofPath(reportId: string, fileId: string, contentType: string): string | null {
  const ext = TYPE_EXT[contentType];
  if (!ext || !UUID_ONLY.test(reportId) || !UUID_ONLY.test(fileId)) return null;
  return `${reportId}/${fileId}.${ext}`;
}

/** 이 경로가 그 보고서의 폴더 안에 있는 캡처 파일인가 */
export function isProofPathOf(path: unknown, reportId: string): path is string {
  if (typeof path !== "string" || path.length > 120) return false;
  const m = PATH.exec(path);
  return !!m && m[1] === reportId;
}

/** 경로의 확장자로 정하는 응답 형식 — 저장된 메타데이터를 믿지 않는다. 모르는 확장자면 null */
export function proofContentType(path: string): string | null {
  const m = PATH.exec(path);
  return m ? EXT_TYPE[m[2]] : null;
}

export type ReportProofInput = { caption: string; channel: string; month: string };
/** month 는 그 달의 1일(YYYY-MM-01) 또는 null */
export type ReportProofValue = { caption: string; channel: string; month: string | null };

export const emptyProofInput = (): ReportProofInput => ({ caption: "", channel: "", month: "" });

export function proofToInput(v: { caption: string | null; channel: string | null; month: string | null }): ReportProofInput {
  return { caption: v.caption ?? "", channel: v.channel ?? "", month: monthKey(v.month) ?? "" };
}

export type CleanProofResult =
  | { ok: true; value: ReportProofValue }
  | { ok: false; error: string; field: keyof ReportProofInput };

export function cleanProofInput(raw: ReportProofInput): CleanProofResult {
  const str = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v));

  const caption = str(raw?.caption).replace(/\s+/g, " ").trim();
  if ([...caption].length > MAX_PROOF_CAPTION) return { ok: false, field: "caption", error: `설명은 ${MAX_PROOF_CAPTION}자까지 적을 수 있습니다.` };

  const chRaw = str(raw?.channel).trim();
  let channel = "";
  if (chRaw) {
    if (Object.prototype.hasOwnProperty.call(CHANNEL_LABEL, chRaw)) channel = chRaw;
    else channel = normalizeChannelText(chRaw) ?? chRaw.slice(0, 40).toLowerCase();
  }

  const moRaw = str(raw?.month).trim();
  let month: string | null = null;
  if (moRaw) {
    const ym = monthKey(moRaw);
    if (!ym) return { ok: false, field: "month", error: "달을 다시 골라주세요." };
    month = `${ym}-01`;
  }

  return { ok: true, value: { caption, channel, month } };
}

/** 가로·세로·용량 — 브라우저가 알려준 값이라 범위를 벗어나면 버린다(null) */
export function cleanProofMeta(raw: { width?: unknown; height?: unknown; bytes?: unknown } | null | undefined): { width: number | null; height: number | null; bytes: number | null } {
  const int = (v: unknown, max: number) => {
    const n = typeof v === "number" ? Math.round(v) : NaN;
    return Number.isFinite(n) && n >= 1 && n <= max ? n : null;
  };
  return { width: int(raw?.width, 20000), height: int(raw?.height, 20000), bytes: int(raw?.bytes, MAX_PROOF_BYTES) };
}

/** 보고서에 싣는 순서 — 달(없는 것은 뒤) → 채널 → 올린 순서. RPC 의 정렬과 같다 */
export function sortProofs<T extends { month: string | null; channel: string; created_at?: string | null; id: string }>(list: readonly T[]): T[] {
  return [...list].sort(
    (a, b) =>
      (a.month == null ? 1 : 0) - (b.month == null ? 1 : 0) ||
      (a.month ?? "").localeCompare(b.month ?? "") ||
      a.channel.localeCompare(b.channel) ||
      (a.created_at ?? "").localeCompare(b.created_at ?? "") ||
      a.id.localeCompare(b.id),
  );
}
