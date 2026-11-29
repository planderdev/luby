import { DECK_HTML } from "./deck-html";

// 루비AI 중국마케팅 서비스 소개서 2027 — https://luby.im/china-marketing
// 미팅에서 링크로 전달하는 자료라 사이트 메뉴·사이트맵에 걸지 않고 검색 색인에서도 뺀다.
// 쿠키·검색 파라미터를 읽지 않는 정적 응답(공개 페이지 CDN 캐시 규약).
export const dynamic = "force-static";

export function GET() {
  return new Response(DECK_HTML, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "x-robots-tag": "noindex, nofollow",
    },
  });
}
