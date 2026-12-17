/**
 * 시딩 계정 붙여넣기 — 구글 시트·엑셀에서 머리글 줄까지 복사한 표(탭 구분)를 계정 목록으로 바꾼다.
 * 진행 기록은 다루지 않는다. 시트의 상태는 처음 등록할 때만 참고한다(컨택중 → 1차 제안 보냄, 보류·거절).
 */
export type SeedingImportRow = {
  handle: string;
  name: string;
  call_name: string;
  is_paid: boolean;
  followers: number | null;
  category: string;
  contact: string;
  price: string;
  care: string;
  offer_text: string;
  contacted: boolean;
  hold: "보류" | "거절" | null;
};

export function parseTsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  const s = text.replace(/\r\n?/g, "\n");
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quoted) {
      if (c === '"' && s[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && cell === "") quoted = true;
    else if (c === "\t") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

/** @아이디·프로필 주소 → 소문자 아이디. 형식이 아니면 null */
export function normalizeHandle(v: string | null | undefined): string | null {
  const s = (v ?? "").trim().toLowerCase().replace(/^https?:\/\/(www\.)?instagram\.com\//, "").replace(/^@/, "").replace(/[/?#].*$/, "");
  return /^[a-z0-9._]{1,30}$/.test(s) ? s : null;
}
export function parseFollowers(v: string | null | undefined): number | null {
  const m = (v ?? "").replace(/[,\s명]/g, "").match(/^(\d+(?:\.\d+)?)(만|천|k|m)?$/i);
  if (!m) return null;
  const unit = { 만: 1e4, 천: 1e3, k: 1e3, m: 1e6 }[(m[2] ?? "").toLowerCase()] ?? 1;
  return Math.round(Number(m[1]) * unit);
}
/** "안녕하세요 홍길동님," 에서 부르는 이름을 꺼낸다 */
export const callNameFrom = (offer: string, fallback: string) => offer.match(/^안녕하세요\s+(.{1,40}?)님[,.\s]/)?.[1] ?? fallback;

const HEADERS: Record<string, RegExp> = {
  handle: /^(계정|아이디|계정 ?링크|id)$/i,
  name: /^(계정 이름|이름|크리에이터( 이름)?|닉네임)$/,
  kind: /^(구분|협업 유형)$/,
  followers: /^팔로워/,
  category: /^(유형|카테고리)$/,
  contact: /^(문의 창구|연락처|연락)$/,
  price: /단가/,
  care: /^(섭외 전 )?확인할 점$/,
  offer: /문안$/,
  status: /^상태$/,
};

export function parseSeedingRows(table: string[][]): { rows: SeedingImportRow[]; skipped: string[]; error?: string } {
  let at = -1, col: Record<string, number> = {};
  for (let i = 0; i < Math.min(table.length, 20); i++) {
    const c: Record<string, number> = {};
    table[i].forEach((h, j) => {
      for (const [k, re] of Object.entries(HEADERS)) if (c[k] === undefined && re.test(h.trim())) { c[k] = j; break; }
    });
    if (c.handle !== undefined && c.name !== undefined) { at = i; col = c; break; }
  }
  if (at < 0) return { rows: [], skipped: [], error: "머리글을 찾지 못했어요. \"계정\"과 \"계정 이름\" 열이 있는 머리글 줄까지 함께 복사해 주세요." };
  const rows: SeedingImportRow[] = [], skipped: string[] = [], seen = new Set<string>();
  for (const r of table.slice(at + 1)) {
    const g = (k: string) => (col[k] === undefined ? "" : (r[col[k]] ?? "").trim());
    if (!g("handle") && !g("name")) continue;
    const handle = normalizeHandle(g("handle"));
    if (!handle || seen.has(handle)) { skipped.push(g("handle") || g("name")); continue; }
    seen.add(handle);
    const name = g("name") || handle, offer = g("offer"), status = g("status");
    rows.push({
      handle, name, call_name: callNameFrom(offer, name), is_paid: g("kind").startsWith("유료"), followers: parseFollowers(g("followers")),
      category: g("category"), contact: g("contact"), price: g("price"), care: g("care"), offer_text: offer,
      contacted: status === "컨택중", hold: status === "보류" || status === "거절" ? status : null,
    });
  }
  return { rows, skipped };
}
