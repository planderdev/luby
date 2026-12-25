import { getStaticSupabase } from "@/lib/supabase/static";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { PROOF_BUCKET, proofContentType } from "@/lib/review-report-proof";

/**
 * 결과 보고서 증빙 자료(플랫폼 통계 캡처) 한 장 — 공유 링크 전용 이미지 주소.
 * 버킷은 비공개라 공개 주소가 없다. 토큰이 맞고 보고서 열람이 켜져 있을 때만(get_review_report_proof 가 확인)
 * 서버가 파일을 읽어 내려준다. 열람을 끄면 이 주소도 바로 404 가 된다.
 */
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const notFound = () => new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

export async function GET(_req: Request, { params }: { params: Promise<{ token: string; id: string }> }) {
  const { token, id } = await params;
  if (!UUID.test(token) || !UUID.test(id)) return notFound();

  const { data: path, error } = await getStaticSupabase().rpc("get_review_report_proof", { p_token: token, p_id: id });
  if (error || typeof path !== "string" || !path) return notFound();
  // 응답 형식은 경로의 확장자로만 정한다(저장된 메타데이터를 믿지 않는다)
  const type = proofContentType(path);
  if (!type) return notFound();

  const { data: file, error: dlErr } = await getAdminSupabase().storage.from(PROOF_BUCKET).download(path);
  if (dlErr || !file) return notFound();

  return new Response(file, {
    headers: {
      "Content-Type": type,
      "Content-Length": String(file.size),
      "Content-Disposition": "inline",
      // 받는 사람의 브라우저에만 잠깐 둔다 — 중간 캐시에는 남기지 않는다
      "Cache-Control": "private, max-age=600",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
    },
  });
}
