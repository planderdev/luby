// 루비AI 중국마케팅 서비스 소개서 2027 — 웹 덱(슬라이드 27장을 한 문서로 묶은 것).
// 슬라이드 원본은 Claude Slides 아티팩트이고, 이 파일은 그 웹 사본이다.
// 문구·요금을 고칠 때는 아티팩트와 이 파일을 함께 고친다. 이미지는 public/china-marketing/.
export const DECK_HTML = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>루비AI 중국마케팅 서비스 소개서 2027</title>
<meta name="description" content="샤오홍슈 체험단부터 따중디엔핑 매장 운영까지, 루비AI 중국마케팅이 대행 없이 직접 실행합니다.">
<meta property="og:type" content="website">
<meta property="og:site_name" content="루비AI">
<meta property="og:title" content="루비AI 중국마케팅 서비스 소개서 2027">
<meta property="og:description" content="샤오홍슈 체험단부터 따중디엔핑 매장 운영까지, 루비AI 중국마케팅이 대행 없이 직접 실행합니다.">
<meta property="og:image" content="https://luby.im/china-marketing/og.jpg?v=2">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="675">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0A0A0B">
<link rel="icon" href="/icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@300;700;800&family=Noto+Sans+KR:wght@400;500;700;900&display=swap">
<link rel="preload" as="image" type="image/webp" href="/china-marketing/cover-xhs-1.webp">
<link rel="preload" as="image" type="image/webp" href="/china-marketing/cover-xhs-2.webp">
<link rel="preload" as="image" type="image/webp" href="/china-marketing/cover-xhs-3.webp">
<link rel="preload" as="image" type="image/webp" href="/china-marketing/cover-xhs-4.webp">
<link rel="preload" as="image" type="image/webp" href="/china-marketing/cover-xhs-5.webp">
<link rel="preload" as="image" type="image/webp" href="/china-marketing/cover-xhs-6.webp">
<style>

/* ── 뷰어: 가로 화면은 한 장씩, 세로 화면은 이어서 ── */
* { margin: 0; }
html { --s: 0.5; background: #0A0A0B; }
body { font: 32px/1.2 'Noto Sans KR', 'Apple SD Gothic Neo', sans-serif; color: #fff; }
h1 { font-size: 96px; font-weight: 600; }
h2 { font-size: 64px; font-weight: 600; }
h3 { font-size: 44px; font-weight: 600; }
p, li, h1, h2, h3 { overflow-wrap: break-word; word-break: keep-all; }
.frame { position: relative; overflow: hidden; width: calc(1920px * var(--s)); height: calc(1080px * var(--s)); }
.frame[hidden] { display: none; }
.frame > section { width: 1920px; height: 1080px; overflow: hidden; box-sizing: border-box; position: relative; isolation: isolate; transform: scale(var(--s)); transform-origin: 0 0; }
.tel { text-decoration: none; }
/* 표지 캡처: 그림이 다 받아질 때까지 시작 자세(투명)로 멈춰 둔다 */
.fan-hold .fan-c { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) { .fan-c { animation: none !important; } }

html[data-mode="deck"], html[data-mode="deck"] body { height: 100%; overflow: hidden; }
html[data-mode="deck"] body { display: grid; grid-template-rows: minmax(0, 1fr) auto; }
html[data-mode="deck"] main { display: grid; place-items: center; min-height: 0; cursor: pointer; }
html[data-mode="scroll"] main { display: flex; flex-direction: column; gap: 6px; }
.hint { display: none; padding: 14px 16px; font-size: 13px; line-height: 1.5; color: #9E9EA8; }
html[data-mode="scroll"] .hint { display: block; }
html[data-mode="scroll"] .bar { display: none; }

.bar { display: flex; align-items: center; gap: 4px; height: 48px; padding: 0 12px; box-sizing: border-box; border-top: 1px solid #2A2A2C; background: #0A0A0B; font-size: 14px; line-height: 1; color: #9E9EA8; }
.bar-title { flex: 1; min-width: 0; padding-left: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bar-count { min-width: 64px; text-align: center; font-weight: 600; font-variant-numeric: tabular-nums; color: #fff; }
.bar button { display: grid; place-items: center; width: 40px; height: 40px; padding: 0; border: 0; border-radius: 999px; background: none; color: #9E9EA8; cursor: pointer; }
.bar button:hover { color: #fff; background: #111113; }
.bar button:disabled { opacity: .35; cursor: default; background: none; color: #9E9EA8; }
.bar button:focus-visible { outline: 2px solid #FF8ED5; outline-offset: 2px; }
.bar svg { width: 20px; height: 20px; }

@media print {
  @page { size: 1920px 1080px; margin: 0; }
  html { --s: 1 !important; background: #fff; }
  html, body { height: auto !important; overflow: visible !important; }
  body, main { display: block !important; }
  .frame, .frame[hidden] { display: block !important; break-after: page; }
  .fan-c { animation: none !important; }
  .frame > section { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .bar, .hint { display: none !important; }
}

/* ── 슬라이드: 피그마 슬라이드 시안(2027 단가표)의 디자인 값 ── */
section {
  --bg: #0A0A0B;
  --card: #151517;
  --line: #2A2A2C;
  --line-soft: #1F1F22;
  --ink: #FFFFFF;
  --ink-2: #E4E4E8;
  --ink-3: #C7C7CC;
  --muted: #9A9AA0;
  --dim: #5A5A60;
  --pink: #EC4899;
  --pink-bg: #24101B;
  --pink-line: #7E2954;
  --chip-bg: #1E1E20;
  background: var(--bg);
  color: var(--ink);
  font-family: 'Noto Sans KR', 'Apple SD Gothic Neo', sans-serif;
  padding: 137px 96px 139px;
  display: flex;
  flex-direction: column;
  gap: 36px;
}

/* 윗줄(문서 이름)과 아랫줄(각주·쪽번호) */
.strap-dot { position: absolute; left: 96px; top: 76px; width: 9px; height: 9px; border-radius: 5px; background: var(--pink); }
.strap { position: absolute; left: 119px; top: 69px; width: 900px; font-size: 21px; line-height: 24px; letter-spacing: 0.38px; color: var(--muted); }
.w { color: var(--ink); }
.foot-line { position: absolute; left: 96px; top: 976px; width: 1728px; height: 2px; background: var(--line); }
.foot { position: absolute; left: 96px; top: 998px; width: 1400px; font-size: 20px; line-height: 24px; color: var(--muted); }
.pg { position: absolute; right: 96px; top: 998px; width: 120px; text-align: right; font-size: 20px; line-height: 24px; color: var(--muted); }

/* 머리: 분홍 번호 + 제목, 오른쪽에 한 줄 설명 */
.head { display: flex; justify-content: space-between; align-items: flex-end; }
.head-l { display: flex; flex-direction: column; gap: 15px; }
.kicker { font-size: 22px; line-height: 26px; font-weight: 700; letter-spacing: 0.8px; color: var(--pink); }
.title { font-size: 60px; line-height: 69px; font-weight: 700; letter-spacing: -1.8px; color: var(--ink); }
.lead { width: 780px; text-align: right; font-size: 26px; line-height: 38px; color: var(--ink-3); }
.hero { font-size: 114px; line-height: 126px; font-weight: 900; letter-spacing: -5.7px; color: var(--ink); }

/* 글자 */
.klabel { font-size: 22px; line-height: 26px; font-weight: 700; letter-spacing: 1.2px; color: var(--pink); }
.ct { font-size: 36px; line-height: 47px; font-weight: 700; letter-spacing: -0.6px; color: var(--ink); }
.body { font-size: 26px; line-height: 38px; color: var(--ink-3); }
.li { font-size: 26px; line-height: 38px; color: var(--ink-3); }
.small { font-size: 22px; line-height: 26px; color: var(--muted); }
.strong { font-size: 33px; line-height: 43px; font-weight: 700; letter-spacing: -0.6px; color: var(--ink); }
.dim { color: var(--dim); }
.pk { color: var(--pink); }

/* 배치 */
.stack { flex: 1; display: flex; flex-direction: column; gap: 24px; }
.cols { flex: 1; display: flex; gap: 24px; }
.g2 { flex: 1; display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px; }
.list { display: flex; flex-direction: column; gap: 8px; }
.push { margin-top: auto; }
.grow { flex: 1; }

/* 카드 */
.card { flex: 1; display: flex; flex-direction: column; background: var(--card); border: 2px solid var(--line); border-radius: 27px; padding: 37px; }
.card-pk { background: var(--pink-bg); border: 2px solid var(--pink-line); }
.hr { height: 2px; background: var(--line); }
.hr-soft { height: 2px; background: var(--line-soft); }
.hr-pk { height: 2px; background: var(--pink-line); }
.ico { align-self: flex-start; width: 40px; height: 40px; color: var(--pink); }
.plus { align-self: center; width: 51px; text-align: center; font-family: Inter, 'Noto Sans KR', sans-serif; font-size: 33px; line-height: 39px; font-weight: 300; color: var(--dim); }
.bottom { display: flex; justify-content: space-between; align-items: center; padding-top: 22px; }

/* 가격: 숫자는 Inter, '원'은 작게 */
.pr { display: flex; justify-content: flex-end; align-items: baseline; gap: 5px; }
.num { font-family: Inter, 'Noto Sans KR', sans-serif; font-size: 42px; line-height: 51px; font-weight: 700; letter-spacing: -0.84px; color: var(--ink); }
.won { font-size: 25px; line-height: 51px; font-weight: 500; color: var(--ink-3); }
.num-xl { font-family: Inter, 'Noto Sans KR', sans-serif; font-size: 51px; line-height: 63px; font-weight: 800; letter-spacing: -1px; color: var(--ink); }
.won-xl { font-size: 28px; line-height: 63px; font-weight: 500; color: var(--ink-3); }
.nego { text-align: right; font-size: 33px; line-height: 51px; font-weight: 700; color: var(--pink); }

/* 분홍 띠(합계·결론) */
.total { display: flex; justify-content: space-between; align-items: center; height: 112px; padding: 0 40px; background: var(--pink-bg); border: 2px solid var(--pink-line); border-radius: 24px; }
.total-l { display: flex; align-items: baseline; gap: 18px; }
.tl { font-size: 28px; line-height: 40px; font-weight: 700; color: var(--ink); }
.tn { font-size: 26px; line-height: 40px; color: var(--ink-3); }

/* 칩 */
.chip { align-self: flex-start; padding: 3px 12px; border-radius: 9px; background: var(--pink-bg); border: 2px solid var(--pink-line); font-size: 21px; line-height: 28px; font-weight: 700; color: var(--pink); }
.chip-n { align-self: flex-start; padding: 3px 12px; border-radius: 9px; background: var(--chip-bg); border: 2px solid var(--line); font-size: 21px; line-height: 28px; font-weight: 700; color: var(--ink-3); }
.chips { display: flex; gap: 12px; }

/* 가로줄 표(상품 · 구성 · 가격) */
.rows { display: flex; flex-direction: column; }
.r { display: grid; grid-template-columns: 492px 1fr 345px; align-items: center; height: 130px; padding: 0 9px; border-top: 2px solid var(--line); }
.rn { display: flex; flex-direction: column; gap: 9px; }
.rd { font-size: 25px; line-height: 37px; color: var(--ink-3); }

/* 카드 안 두 칸 줄(이름 · 값) */
.kv { display: flex; justify-content: space-between; align-items: center; padding: 19px 0; border-top: 2px solid var(--line-soft); }
.v { font-size: 27px; line-height: 36px; font-weight: 700; color: var(--ink); }
.pl { display: flex; justify-content: space-between; align-items: center; height: 109px; border-bottom: 2px solid var(--line-soft); }
.pl-l { display: flex; flex-direction: column; gap: 3px; }
.pn { font-size: 24px; line-height: 32px; color: var(--ink-2); }
.ps { font-size: 20px; line-height: 27px; color: var(--muted); }
.pp { font-family: Inter, 'Noto Sans KR', sans-serif; font-size: 27px; line-height: 34px; font-weight: 700; letter-spacing: -0.25px; color: var(--ink); }
.pp-xl { font-family: Inter, 'Noto Sans KR', sans-serif; font-size: 34px; line-height: 42px; font-weight: 700; letter-spacing: -0.3px; color: var(--pink); }

/* 사실 줄(왼쪽 목록) */
.fact { display: flex; flex-direction: column; justify-content: center; gap: 6px; height: 163px; border-top: 2px solid var(--line); }

/* 이미지 */
.phones { display: flex; gap: 18px; }
.phone { width: 247px; height: 470px; border-radius: 16px; object-fit: cover; }
.shot { border-radius: 16px; object-fit: contain; }
.logo { width: 96px; height: 96px; border-radius: 22px; object-fit: cover; }
.paper { flex: 1; display: flex; justify-content: center; align-items: center; background: #FFFFFF; border-radius: 27px; }

/* 표지형 슬라이드(표지 · 요금 간지 · 마무리) */
.bg { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; }
.year { position: absolute; left: 936px; top: 658px; width: 887px; height: 288px; }
.cover-title { position: absolute; left: 145px; top: 651px; width: 780px; }
.cover-line { position: absolute; left: 108px; top: 960px; width: 1704px; height: 2px; background: var(--line); }
.cover-l { position: absolute; left: 108px; top: 1003px; width: 1200px; font-size: 21px; line-height: 25px; color: var(--muted); }
.cover-r { position: absolute; right: 84px; top: 1003px; width: 400px; text-align: right; font-size: 21px; line-height: 25px; color: var(--muted); }
.tel { color: var(--ink); }

/* 숫자 타일 · 막대 차트(샤오홍슈 검색량) */
.side { flex: none; display: flex; flex-direction: column; gap: 24px; width: 520px; }
.tile { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 4px; padding: 0 37px; background: var(--card); border: 2px solid var(--line); border-radius: 27px; }
.tile-pk { background: var(--pink-bg); border: 2px solid var(--pink-line); }
.tile-n { font-family: Inter, 'Noto Sans KR', sans-serif; font-size: 54px; line-height: 58px; font-weight: 800; letter-spacing: -1.4px; color: var(--ink); }
.tile-n-pk { color: var(--pink); }
.tile-t { font-size: 27px; line-height: 36px; font-weight: 700; color: var(--ink); }
.tile-s { font-size: 24px; line-height: 30px; color: var(--muted); }
.chart { flex: 1; display: flex; justify-content: space-around; align-items: flex-end; padding: 0 30px; border-bottom: 2px solid var(--line); }
.bc { width: 300px; display: flex; flex-direction: column; align-items: center; gap: 12px; }
.bv { font-family: Inter, 'Noto Sans KR', sans-serif; font-size: 48px; line-height: 56px; font-weight: 800; letter-spacing: -1px; color: var(--ink); }
.bv-pk { color: var(--pink); }
.cbar { width: 220px; border-radius: 14px; }
.chart-x { display: flex; justify-content: space-around; padding: 14px 30px 0; }
.chart-x-l { width: 300px; text-align: center; font-size: 24px; line-height: 28px; color: var(--muted); }
.kv-pk { border-top: 2px solid var(--pink-line); }

/* 표지: 체험단 결과 캡처가 한곳에서 부채꼴로 펼쳐진다(IR 덱 표지와 같은 캡처 6장).
   일반 규칙이 펼쳐진 완성 모습이고, 시작 자세는 @keyframes 의 from 에 둔다. */
.fan { position: absolute; left: 761px; top: 56px; width: 1062px; height: 605px; }
.fan-c { position: absolute; object-fit: contain; }
.fan-1 { left: 0px; top: 38px; width: 360px; height: 514px; animation: fan-fade 340ms ease-out 120ms both, fan-1 850ms cubic-bezier(.2,.9,.3,1) 120ms both; }
.fan-2 { left: 167px; top: 31px; width: 331px; height: 505px; animation: fan-fade 340ms ease-out 60ms both, fan-2 850ms cubic-bezier(.2,.9,.3,1) 60ms both; }
.fan-3 { left: 291px; top: 10px; width: 304px; height: 495px; animation: fan-fade 340ms ease-out both, fan-3 850ms cubic-bezier(.2,.9,.3,1) both; }
.fan-4 { left: 424px; top: 0px; width: 331px; height: 505px; animation: fan-fade 340ms ease-out 60ms both, fan-4 850ms cubic-bezier(.2,.9,.3,1) 60ms both; }
.fan-5 { left: 543px; top: 19px; width: 360px; height: 514px; animation: fan-fade 340ms ease-out 120ms both, fan-5 850ms cubic-bezier(.2,.9,.3,1) 120ms both; }
.fan-6 { left: 645px; top: 82px; width: 417px; height: 522px; animation: fan-fade 340ms ease-out 180ms both, fan-6 850ms cubic-bezier(.2,.9,.3,1) 180ms both; }
@keyframes fan-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes fan-1 { from { transform: translate(263px, -38px) rotate(12deg) scale(0.9); } to { transform: translate(0px, 0px) rotate(0deg) scale(1); } }
@keyframes fan-2 { from { transform: translate(111px, -26px) rotate(7deg) scale(0.9); } to { transform: translate(0px, 0px) rotate(0deg) scale(1); } }
@keyframes fan-3 { from { transform: translate(0px, 24px) rotate(3deg) scale(0.9); } to { transform: translate(0px, 0px) rotate(0deg) scale(1); } }
@keyframes fan-4 { from { transform: translate(-146px, 5px) rotate(-7deg) scale(0.9); } to { transform: translate(0px, 0px) rotate(0deg) scale(1); } }
@keyframes fan-5 { from { transform: translate(-280px, -19px) rotate(-12deg) scale(0.9); } to { transform: translate(0px, 0px) rotate(0deg) scale(1); } }
@keyframes fan-6 { from { transform: translate(-410px, -86px) rotate(-24deg) scale(0.9); } to { transform: translate(0px, 0px) rotate(0deg) scale(1); } }

/* 여행 코스(사진 두 장 위로 이어지는 동선) · 시즌 달력 */
.course { position: relative; width: 1728px; height: 470px; }
.course-bg { position: absolute; left: 0; top: 0; width: 1728px; height: 470px; }
.day1 { position: absolute; left: 0; top: 0; width: 652px; height: 470px; border-radius: 27px; object-fit: cover; }
.day2 { position: absolute; left: 676px; top: 0; width: 1052px; height: 470px; border-radius: 27px; object-fit: cover; }
.day-chip { position: absolute; top: 24px; width: 96px; box-sizing: border-box; padding: 6px 0; border-radius: 999px; background: #1E1E20; border: 2px solid #3A3A3E; text-align: center; font-family: Inter, 'Noto Sans KR', sans-serif; font-size: 20px; line-height: 24px; font-weight: 700; color: var(--ink); }
.stop { position: absolute; display: flex; flex-direction: column; gap: 2px; text-align: center; text-shadow: 0 0 14px rgba(10, 10, 11, 0.9); }
.stop-w { font-size: 21px; line-height: 27px; color: var(--ink-2); }
.stop-t { font-size: 31px; line-height: 40px; font-weight: 700; letter-spacing: -0.6px; color: var(--ink); }
.stop-n { position: absolute; width: 30px; height: 30px; border-radius: 15px; background: #FFFFFF; text-align: center; font-family: Inter, 'Noto Sans KR', sans-serif; font-size: 20px; line-height: 30px; font-weight: 800; color: #0A0A0B; }
.step { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 8px; height: 164px; box-sizing: border-box; background: var(--card); border: 2px solid var(--line); border-radius: 27px; padding: 0 37px; }
.step-pk { background: var(--pink-bg); border: 2px solid var(--pink-line); }
.step-h { display: flex; align-items: baseline; gap: 14px; }
.season { position: relative; width: 1728px; height: 300px; box-sizing: border-box; background: var(--card); border: 2px solid var(--line); border-radius: 27px; }
.axis { position: absolute; left: 68px; top: 213px; width: 1588px; height: 4px; border-radius: 2px; background: #4A4A50; }
.peak { position: absolute; top: 204px; height: 22px; border-radius: 8px; background: var(--pink); box-shadow: 0 0 28px rgba(236, 72, 153, 0.55); }
.sea { position: absolute; top: 30px; width: 260px; display: flex; flex-direction: column; align-items: center; }
.sea-chip { align-self: center; padding: 3px 14px; border-radius: 9px; background: var(--pink-bg); border: 2px solid var(--pink-line); font-size: 21px; line-height: 28px; font-weight: 700; color: var(--pink); }
.sea-d { font-size: 24px; line-height: 32px; color: var(--ink-3); }
.mon { position: absolute; top: 242px; width: 80px; text-align: center; font-size: 22px; line-height: 28px; color: var(--muted); }
.big { font-family: Inter, 'Noto Sans KR', sans-serif; font-size: 92px; line-height: 98px; font-weight: 800; letter-spacing: -3px; color: var(--ink); }
</style>
</head>
<body>
<p class="hint">루비AI 중국마케팅 서비스 소개서 2027 · 화면을 가로로 돌리면 한 장씩 크게 볼 수 있습니다.</p>
<main id="deck" aria-label="루비AI 중국마케팅 서비스 소개서 2027">
<div class="frame" data-n="1">
<section id="cover">
<svg class="bg" width="1920" height="1080" viewBox="0 0 1920 1080"><defs><radialGradient id="glow-cover" cx="1635" cy="230" r="780" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#EC4899" stop-opacity="0.24"/><stop offset="0.45" stop-color="#EC4899" stop-opacity="0.09"/><stop offset="1" stop-color="#EC4899" stop-opacity="0"/></radialGradient></defs><rect width="1920" height="1080" fill="url(#glow-cover)"/></svg>
<img decoding="async" class="year" src="/china-marketing/year-2027.svg" alt="">
<div class="fan">
<img class="fan-c fan-6" src="/china-marketing/cover-xhs-6.webp" alt="샤오홍슈 체험단 게시물: 제주 옷가게 쇼핑 후기">
<img class="fan-c fan-1" src="/china-marketing/cover-xhs-1.webp" alt="샤오홍슈 체험단 게시물: 제주 식당 방문 후기">
<img class="fan-c fan-5" src="/china-marketing/cover-xhs-5.webp" alt="샤오홍슈 체험단 게시물: 제주 사진관 방문 후기">
<img class="fan-c fan-2" src="/china-marketing/cover-xhs-2.webp" alt="샤오홍슈 체험단 게시물: 제주 고깃집 방문 후기">
<img class="fan-c fan-4" src="/china-marketing/cover-xhs-4.webp" alt="샤오홍슈 체험단 게시물: 제주 수족관 라운지 방문 후기">
<img class="fan-c fan-3" src="/china-marketing/cover-xhs-3.webp" alt="샤오홍슈 체험단 게시물: 제주 고깃집 방문 후기">
</div>
<img decoding="async" src="/china-marketing/logo-white.svg" alt="Luby" style="position:absolute;left:145px;top:104px;width:176px;height:56px;object-fit:contain">
<h1 class="hero cover-title">중국마케팅<br>서비스 소개서</h1>
<div class="cover-line"></div>
<p class="cover-l">샤오홍슈 체험단부터 따중디엔핑 매장 운영까지, 대행 없이 직접 실행합니다.</p>
<p class="cover-r">(주) 플랜더</p>
</section>
</div>
<div class="frame" data-n="2" hidden>
<section id="direct" style="justify-content:flex-end;gap:30px;padding-bottom:172px">
<svg class="bg" width="1920" height="1080" viewBox="0 0 1920 1080"><defs><radialGradient id="glow-direct" cx="1635" cy="230" r="780" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#EC4899" stop-opacity="0.24"/><stop offset="0.45" stop-color="#EC4899" stop-opacity="0.09"/><stop offset="1" stop-color="#EC4899" stop-opacity="0"/></radialGradient></defs><rect width="1920" height="1080" fill="url(#glow-direct)"/></svg>
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국마케팅 서비스 소개서 2027</p>
<p class="kicker">01 소개</p>
<h1 class="hero">대행·대대행 없이<br>직접 실행합니다</h1>
<p class="lead" style="width:1180px;text-align:left">제주에 있는 IT·디자인·마케팅 에이전시 (주)플랜더가 한국 직원과 중국 현지 직원을 직접 고용해 운영하는 중국마케팅 실행사입니다.</p>
<div class="chips">
<p class="chip-n">제주 본사</p>
<p class="chip-n">중국 현지 직원 직접 고용</p>
<p class="chip-n">IT·디자인·마케팅 한 팀</p>
</div>
<div class="foot-line"></div>
<p class="foot">(주) 플랜더</p>
<p class="pg">02</p>
</section>
</div>
<div class="frame" data-n="3" hidden>
<section id="worries">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국마케팅 서비스 소개서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">02 고민</p>
<h2 class="title">이런 고민이 있다면</h2>
</div>
<p class="lead">중국마케팅을 시작할 때입니다.</p>
</div>
<div class="stack">
<div class="g2">
<div class="card">
<p class="klabel">실행 인력</p>
<h3 class="ct" style="margin-top:15px">전문가를 고용하긴 어렵고, 중국마케팅은 해보고 싶어요</h3>
</div>
<div class="card">
<p class="klabel">인플루언서</p>
<h3 class="ct" style="margin-top:15px">우리 브랜드와 맞는 인플루언서를 매칭하고 싶어요</h3>
</div>
<div class="card">
<p class="klabel">매장 방문</p>
<h3 class="ct" style="margin-top:15px">중국 관광객이 우리 매장에 방문하면 좋겠어요</h3>
</div>
<div class="card">
<p class="klabel">시장 이해</p>
<h3 class="ct" style="margin-top:15px">중화권 시장에 대한 이해가 전혀 없어요</h3>
</div>
</div>
<div class="total">
<div class="total-l">
<p class="tl">루비AI가 한 번에 맡습니다</p>
<p class="tn">실행 인력, 인플루언서 매칭, 현지 채널 운영, 광고 집행</p>
</div>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">(주) 플랜더</p>
<p class="pg">03</p>
</section>
</div>
<div class="frame" data-n="4" hidden>
<section id="platforms">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국마케팅 서비스 소개서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">03 채널</p>
<h2 class="title">중국 손님이 쓰는 플랫폼</h2>
</div>
<p class="lead">중국에서는 글로벌 SNS 사용이 제한되어,<br>자체 플랫폼의 영향력이 큽니다.</p>
</div>
<div class="stack">
<div class="cols">
<div class="card">
<p class="klabel">한국의 카카오톡</p>
<div style="display:flex;gap:24px;align-items:center;margin-top:20px">
<img decoding="async" class="logo" src="/china-marketing/logo-wechat.png" alt="위챗 로고">
<h3 class="ct">위챗 <span class="dim">微信</span></h3>
</div>
<div class="hr" style="margin-top:26px"></div>
<div class="list" style="margin-top:22px">
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;중국 스마트폰 사용자 대부분이 쓰는 메신저</p>
</div>
</div>
<div class="card">
<p class="klabel">한국의 인스타그램</p>
<div style="display:flex;gap:24px;align-items:center;margin-top:20px">
<img decoding="async" class="logo" src="/china-marketing/logo-xiaohongshu.png" alt="샤오홍슈 로고">
<h3 class="ct">샤오홍슈 <span class="dim">小红书</span></h3>
</div>
<div class="hr" style="margin-top:26px"></div>
<div class="list" style="margin-top:22px">
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;젊은 층이 일상과 여행을 기록하는 SNS</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;맛집·여행 정보를 검색으로 찾는 곳</p>
</div>
<p class="chip push">루비AI 운영 채널</p>
</div>
<div class="card">
<p class="klabel">한국의 카카오맵·네이버지도</p>
<div style="display:flex;gap:24px;align-items:center;margin-top:20px">
<img decoding="async" class="logo" src="/china-marketing/logo-dianping.png" alt="따중디엔핑 로고">
<h3 class="ct">따중디엔핑 <span class="dim">大众点评</span></h3>
</div>
<div class="hr" style="margin-top:26px"></div>
<div class="list" style="margin-top:22px">
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;구글맵을 쓰기 어려운 중국 손님이 사용</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;매장과 리뷰를 찾는 지도·리뷰 앱</p>
</div>
<p class="chip push">루비AI 운영 채널</p>
</div>
</div>
<div class="total">
<div class="total-l">
<p class="tl">루비AI 운영 채널</p>
<p class="tn">샤오홍슈로 알리고, 따중디엔핑으로 방문을 굳힙니다</p>
</div>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">(주) 플랜더</p>
<p class="pg">04</p>
</section>
</div>
<div class="frame" data-n="5" hidden>
<section id="xhs-search">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국마케팅 서비스 소개서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">03 채널</p>
<h2 class="title">샤오홍슈는 <span class="pk">검색하는 앱</span>입니다</h2>
</div>
<p class="lead">중국 손님은 맛집·여행·쇼핑 정보를<br>샤오홍슈 검색으로 찾습니다.</p>
</div>
<div class="stack">
<div class="cols">
<div class="card">
<p class="klabel">샤오홍슈 하루 검색량</p>
<div class="chart">
<div class="bc">
<p class="bv">3억 회</p>
<div class="cbar" style="height:94px;background:#3A1A2A"></div>
</div>
<div class="bc">
<p class="chip" style="align-self:center">1년 반 만에 2배</p>
<p class="bv">6억 회</p>
<div class="cbar" style="height:188px;background:#7E2954"></div>
</div>
<div class="bc">
<p class="chip" style="align-self:center">월 이용자 4억 명</p>
<p class="bv bv-pk">8억 회+</p>
<div class="cbar" style="height:250px;background:#EC4899"></div>
</div>
</div>
<div class="chart-x">
<p class="chart-x-l">2023년 중반</p>
<p class="chart-x-l">2024년 4분기</p>
<p class="chart-x-l">2026년 5월</p>
</div>
</div>
<div class="side">
<div class="tile">
<p class="tile-n">70%</p>
<p class="tile-t">검색을 쓰는 월 이용자</p>
<p class="tile-s">샤오홍슈 이용자 10명 중 7명</p>
</div>
<div class="tile tile-pk">
<p class="tile-n tile-n-pk">3명 중 1명</p>
<p class="tile-t">앱을 열자마자 검색</p>
<p class="tile-s">앱에서 하는 첫 행동이 검색</p>
</div>
<div class="tile">
<p class="tile-n">약 70%</p>
<p class="tile-t">여성 이용자 비중</p>
<p class="tile-s">치엔과(千瓜) 이용자 보고서 기준</p>
</div>
</div>
</div>
<div class="total">
<div class="total-l">
<p class="tl">검색했을 때 매장 정보가 없으면</p>
<p class="tn">그 자리는 다른 매장의 후기가 채웁니다</p>
</div>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">출처: 샤오홍슈 2024 검색 트렌드 보고서 · 치엔과 이용자 보고서 · 중국 현지 매체 보도 (하루 검색량은 추정치 포함)</p>
<p class="pg">05</p>
</section>
</div>
<div class="frame" data-n="6" hidden>
<section id="flow">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국마케팅 서비스 소개서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">04 서비스</p>
<h2 class="title">서비스 한눈에 보기</h2>
</div>
<p class="lead">샤오홍슈로 알리고,<br>따중디엔핑으로 방문을 굳힙니다.</p>
</div>
<div class="stack">
<div style="flex:1;display:flex">
<div class="card">
<p class="klabel">01</p>
<h3 class="ct" style="margin-top:15px">샤오홍슈 체험단</h3>
<div class="list" style="margin-top:26px">
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;인플루언서 10팀 이상 매장 방문</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;사진과 영상 업로드</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;해시태그로 검색 노출</p>
</div>
<div class="hr push"></div>
<div class="bottom">
<p class="small">역할</p>
<p class="strong">알립니다</p>
</div>
</div>
<p class="plus">+</p>
<div class="card">
<p class="klabel">02</p>
<h3 class="ct" style="margin-top:15px">샤오홍슈 공식계정 관리</h3>
<div class="list" style="margin-top:26px">
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;공식계정(블루 V) 등록</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;매장 직접 방문 촬영</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;주 1회부터 2회까지 업로드</p>
</div>
<div class="hr push"></div>
<div class="bottom">
<p class="small">역할</p>
<p class="strong">믿게 합니다</p>
</div>
</div>
<p class="plus">+</p>
<div class="card">
<p class="klabel">03</p>
<h3 class="ct" style="margin-top:15px">따중디엔핑 매장 개통과 활성화</h3>
<div class="list" style="margin-top:26px">
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;매장 꾸미기</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;쿠폰(단체구매)</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;리뷰와 가게 노출 순위 관리</p>
</div>
<div class="hr push"></div>
<div class="bottom">
<p class="small">역할</p>
<p class="strong">방문하게 합니다</p>
</div>
</div>
</div>
<div class="total">
<div class="total-l">
<p class="tl">올인원 서비스</p>
<p class="tn">이 세 가지를 한 번에 묶은 상품 · 샤오홍슈 광고는 선택으로 더합니다</p>
</div>
<p class="tn">요금은 뒤에서 안내드립니다</p>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">(주) 플랜더</p>
<p class="pg">06</p>
</section>
</div>
<div class="frame" data-n="7" hidden>
<section id="xhs-review">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국마케팅 서비스 소개서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">04 서비스</p>
<h2 class="title">샤오홍슈 체험단</h2>
</div>
<p class="lead">인플루언서가 매장을 직접 방문해<br>사진과 영상을 올립니다.</p>
</div>
<div class="cols" style="gap:48px">
<div style="width:560px;display:flex;flex-direction:column">
<div class="fact">
<p class="strong">10팀 이상 방문</p>
<p class="body">팔로워 1천부터 10만까지의 인플루언서로 구성합니다</p>
</div>
<div class="fact">
<p class="strong">사진과 영상 촬영</p>
<p class="body">매장에서 직접 촬영해 샤오홍슈에 올립니다</p>
</div>
<div class="fact">
<p class="strong">해시태그 검색 노출</p>
<p class="body">매장·제품과 관련 높은 해시태그를 사용합니다</p>
</div>
<div class="fact">
<p class="strong">따중디엔핑 리뷰</p>
<p class="body">올인원 구성에는 리뷰까지 포함합니다</p>
</div>
<div class="hr"></div>
</div>
<div class="card">
<div class="phones">
<img decoding="async" class="phone" src="/china-marketing/xhs-review-1.jpg" alt="샤오홍슈 체험단 게시물: 술집 앞에서 찍은 사진">
<img decoding="async" class="phone" src="/china-marketing/xhs-review-2.jpg" alt="샤오홍슈 체험단 게시물: 고깃집 식사 사진">
<img decoding="async" class="phone" src="/china-marketing/xhs-review-3.jpg" alt="샤오홍슈 체험단 게시물: 고깃집 테이블 사진">
<img decoding="async" class="phone" src="/china-marketing/xhs-review-4.jpg" alt="샤오홍슈 체험단 게시물: 수중 체험 사진">
</div>
<p class="small push">실제로 진행한 샤오홍슈 체험단 콘텐츠</p>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">(주) 플랜더</p>
<p class="pg">07</p>
</section>
</div>
<div class="frame" data-n="8" hidden>
<section id="xhs-tour">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국마케팅 서비스 소개서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">04 서비스</p>
<h2 class="title">팸투어와 왕홍투어</h2>
</div>
<p class="lead">더 큰 확산이 필요할 때 선택합니다.</p>
</div>
<div class="cols" style="gap:48px">
<div style="width:600px;display:flex;flex-direction:column;gap:24px">
<div class="card" style="padding:32px 37px">
<p class="klabel">팔로워 1만 이상</p>
<h3 class="ct" style="margin-top:12px">팸투어(4인)</h3>
<div class="list" style="margin-top:18px">
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;체험단 1팀, 브이로그 방식 촬영</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;4개 계정에 업로드</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;업체마다 20초부터 30초까지 촬영</p>
</div>
</div>
<div class="card" style="padding:32px 37px">
<p class="klabel">팔로워 20만 이상</p>
<h3 class="ct" style="margin-top:12px">왕홍투어</h3>
<div class="list" style="margin-top:18px">
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;왕홍 1팀, 단독 촬영</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;브이로그 방식 촬영 선택 가능</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;가격은 섭외 대상에 따라 협의</p>
</div>
</div>
</div>
<div class="card">
<div class="phones">
<img decoding="async" class="phone" style="width:237px;height:450px" src="/china-marketing/xhs-content-1.jpg" alt="샤오홍슈 게시물: 제주에서 찍은 인생네컷 사진">
<img decoding="async" class="phone" style="width:237px;height:450px" src="/china-marketing/xhs-content-2.jpg" alt="샤오홍슈 게시물: 제주 거리에서 찍은 사진">
<img decoding="async" class="phone" style="width:237px;height:450px" src="/china-marketing/xhs-content-3.jpg" alt="샤오홍슈 게시물: 제주 공항 근처 풍경 사진">
<img decoding="async" class="phone" style="width:237px;height:450px" src="/china-marketing/xhs-content-4.jpg" alt="샤오홍슈 게시물: 제주 식당 음식 사진">
</div>
<p class="small push">샤오홍슈에 올라간 실제 콘텐츠</p>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">(주) 플랜더</p>
<p class="pg">08</p>
</section>
</div>
<div class="frame" data-n="9" hidden>
<section id="course">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국마케팅 서비스 소개서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">04 서비스</p>
<h2 class="title">다섯 곳을 <span class="pk">하나의 여행 코스</span>로 묶습니다</h2>
</div>
<p class="lead">왕홍 한 명이 이틀 동안 함께 돌며<br>하나의 여행 콘텐츠로 만듭니다.</p>
</div>
<div class="stack">
<div class="course">
<img class="day1" src="/china-marketing/course-day1.webp" alt="창밖으로 남산타워가 보이는 호텔 객실">
<img class="day2" src="/china-marketing/course-day2.webp" alt="시장 기념품 가게에서 촬영하는 사람들">
<svg class="course-bg" width="1728" height="470" viewBox="0 0 1728 470" aria-label="다섯 곳을 잇는 여행 동선"><rect x="0" y="0" width="652" height="470" rx="27" fill="#0A0A0B" fill-opacity="0.66"/><rect x="676" y="0" width="1052" height="470" rx="27" fill="#0A0A0B" fill-opacity="0.66"/><rect x="1" y="1" width="650" height="468" rx="26" fill="none" stroke="#2A2A2C" stroke-width="2"/><rect x="677" y="1" width="1050" height="468" rx="26" fill="none" stroke="#2A2A2C" stroke-width="2"/><path d="M0 302C60 290 110 280 175 280C290 280 370 314 491 314C620 314 770 280 863 262C960 241 1110 196 1237 196C1370 196 1450 280 1581 280C1640 280 1690 262 1728 244" fill="none" stroke="#EC4899" stroke-opacity="0.25" stroke-width="14"/><path d="M0 302C60 290 110 280 175 280C290 280 370 314 491 314C620 314 770 280 863 262C960 241 1110 196 1237 196C1370 196 1450 280 1581 280C1640 280 1690 262 1728 244" fill="none" stroke="#EC4899" stroke-width="4"/><circle cx="175" cy="280" r="36" fill="#EC4899" fill-opacity="0.25"/><circle cx="175" cy="280" r="28" fill="#EC4899"/><g transform="translate(161 266) scale(1.1667)" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/></g><circle cx="491" cy="314" r="36" fill="#EC4899" fill-opacity="0.25"/><circle cx="491" cy="314" r="28" fill="#EC4899"/><g transform="translate(477 300) scale(1.1667)" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1 .9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1 .9 2 2 2h3Zm0 0v7"/></g><circle cx="863" cy="262" r="36" fill="#EC4899" fill-opacity="0.25"/><circle cx="863" cy="262" r="28" fill="#EC4899"/><g transform="translate(849 248) scale(1.1667)" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.500-3z"/><circle cx="12" cy="13" r="3"/></g><circle cx="1237" cy="196" r="36" fill="#EC4899" fill-opacity="0.25"/><circle cx="1237" cy="196" r="28" fill="#EC4899"/><g transform="translate(1223 182) scale(1.1667)" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.900 5.800a2 2 0 0 0 1.300 1.300L21 12l-5.800 1.900a2 2 0 0 0-1.300 1.300L12 21l-1.900-5.800a2 2 0 0 0-1.300-1.300L3 12l5.800-1.900a2 2 0 0 0 1.300-1.300L12 3Z"/></g><circle cx="1581" cy="280" r="36" fill="#EC4899" fill-opacity="0.25"/><circle cx="1581" cy="280" r="28" fill="#EC4899"/><g transform="translate(1567 266) scale(1.1667)" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 22h8"/><path d="M7 10h10"/><path d="M12 15v7"/><path d="M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.500 4-2 6-2 8a5 5 0 0 0 5 5Z"/></g></svg>
<p class="day-chip" style="left:24px">DAY 1</p>
<p class="day-chip" style="left:700px">DAY 2</p>
<div class="stop" style="left:25px;top:130px;width:300px">
<p class="stop-w">1일차 오후</p>
<p class="stop-t">숙박</p>
<p class="stop-w">체크인과 객실 리뷰</p>
</div>
<p class="stop-n" style="left:185px;top:242px">1</p>
<div class="stop" style="left:341px;top:350px;width:300px">
<p class="stop-w">1일차 저녁</p>
<p class="stop-t">음식</p>
<p class="stop-w">현지 맛집 방문</p>
</div>
<p class="stop-n" style="left:501px;top:276px">2</p>
<div class="stop" style="left:703px;top:112px;width:320px">
<p class="stop-w">2일차 오전</p>
<p class="stop-t">관광명소</p>
<p class="stop-w">사진 명소 촬영</p>
</div>
<p class="stop-n" style="left:873px;top:224px">3</p>
<div class="stop" style="left:1017px;top:232px;width:440px">
<p class="stop-w">2일차 오후</p>
<p class="stop-t">K-뷰티·메디컬·웰니스 체험</p>
<p class="stop-w">K-웰니스와 액티비티</p>
</div>
<p class="stop-n" style="left:1247px;top:158px">4</p>
<div class="stop" style="left:1441px;top:130px;width:280px">
<p class="stop-w">2일차 저녁</p>
<p class="stop-t">음식</p>
<p class="stop-w">야식과 술집</p>
</div>
<p class="stop-n" style="left:1591px;top:242px">5</p>
</div>
<div style="display:flex">
<div class="step">
<div class="step-h">
<p class="klabel">01</p>
<h3 class="ct">콘텐츠</h3>
</div>
<p class="body">왕홍 한 명이 다섯 곳을 하나로 엮습니다</p>
</div>
<p class="plus">→</p>
<div class="step">
<div class="step-h">
<p class="klabel">02</p>
<h3 class="ct">동선</h3>
</div>
<p class="body">관광객이 왕홍의 동선을 따라갑니다</p>
</div>
<p class="plus">→</p>
<div class="step step-pk">
<div class="step-h">
<p class="klabel">03</p>
<h3 class="ct">따중디엔핑으로 측정</h3>
</div>
<p class="body">쿠폰 정산으로 방문 데이터를 쌓습니다</p>
</div>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">코스는 예시이며, 지역과 매장에 맞춰 구성합니다.</p>
<p class="pg">09</p>
</section>
</div>
<div class="frame" data-n="10" hidden>
<section id="xhs-koc">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국마케팅 서비스 소개서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">04 서비스</p>
<h2 class="title">체험단과 왕홍, <span class="pk">역할이 다릅니다</span></h2>
</div>
<p class="lead">후기는 여러 명이 쌓고,<br>화제는 한 명이 만듭니다.</p>
</div>
<div class="stack">
<div class="cols">
<div class="card card-pk">
<p class="klabel">여러 명의 방문 후기 · KOC</p>
<h3 class="ct" style="margin-top:12px">샤오홍슈 체험단</h3>
<div class="push">
<div class="kv kv-pk"><p class="body">팔로워</p><p class="v">1천부터 10만까지</p></div>
<div class="kv kv-pk"><p class="body">강점</p><p class="v">실제 방문 후기로 신뢰를 쌓음</p></div>
<div class="kv kv-pk"><p class="body">콘텐츠</p><p class="v">10팀 이상의 게시물이 검색에 쌓임</p></div>
<div class="kv kv-pk"><p class="body">이럴 때</p><p class="v pk">매장을 처음 알릴 때, 후기가 부족할 때</p></div>
</div>
</div>
<div class="card">
<p class="klabel">한 팀의 넓은 노출 · KOL</p>
<h3 class="ct" style="margin-top:12px">팸투어와 왕홍투어</h3>
<div class="push">
<div class="kv"><p class="body">팔로워</p><p class="v">팸투어 1만 이상, 왕홍 20만 이상</p></div>
<div class="kv"><p class="body">강점</p><p class="v">한 번에 넓게 알리고 화제를 만듦</p></div>
<div class="kv"><p class="body">콘텐츠</p><p class="v">브이로그 방식의 단독 촬영 영상</p></div>
<div class="kv"><p class="body">이럴 때</p><p class="v">오픈·시즌 행사처럼 확산이 필요할 때</p></div>
</div>
</div>
</div>
<div class="total">
<div class="total-l">
<p class="tl">추천 순서</p>
<p class="tn">체험단으로 후기를 먼저 쌓고, 확산이 필요할 때 팸투어·왕홍투어를 더합니다</p>
</div>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">(주) 플랜더</p>
<p class="pg">10</p>
</section>
</div>
<div class="frame" data-n="11" hidden>
<section id="xhs-official">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국마케팅 서비스 소개서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">04 서비스</p>
<h2 class="title">샤오홍슈 공식계정 관리</h2>
</div>
<p class="lead">등록부터 촬영·업로드·CS까지 맡습니다.</p>
</div>
<div class="stack">
<div class="cols">
<div class="card">
<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12 2 2 4-4"/></svg>
<h3 class="ct push">블루 V 등록</h3>
<p class="body" style="margin-top:12px">샤오홍슈 공식계정(블루 V)을 등록하고 계정을 관리합니다.</p>
</div>
<div class="card">
<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>
<h3 class="ct push">방문 촬영</h3>
<p class="body" style="margin-top:12px">담당자가 매장을 직접 방문해 촬영합니다.</p>
</div>
<div class="card">
<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/></svg>
<h3 class="ct push">주 1~2회 업로드</h3>
<p class="body" style="margin-top:12px">주 1회부터 2회까지 콘텐츠를 올립니다.</p>
</div>
<div class="card">
<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>
<h3 class="ct push">CS 운영</h3>
<p class="body" style="margin-top:12px">계정으로 들어오는 중국 손님 문의에 응대합니다.</p>
</div>
</div>
<div class="total">
<div class="total-l">
<p class="tl">공식계정의 역할</p>
<p class="tn">체험단 콘텐츠를 본 손님이 공식계정에서 매장을 확인합니다</p>
</div>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">(주) 플랜더</p>
<p class="pg">11</p>
</section>
</div>
<div class="frame" data-n="12" hidden>
<section id="xhs-seo">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국마케팅 서비스 소개서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">04 서비스</p>
<h2 class="title">검색에 걸리는 <span class="pk">콘텐츠로 만듭니다</span></h2>
</div>
<p class="lead">올리는 것보다,<br>검색했을 때 나오는 것이 중요합니다.</p>
</div>
<div class="stack">
<div class="cols">
<div class="card">
<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
<h3 class="ct push">검색 키워드</h3>
<p class="body" style="margin-top:12px">제목과 본문 앞부분에 손님이 찾는 검색어를 넣습니다.</p>
</div>
<div class="card">
<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>
<h3 class="ct push">구체적인 검색어</h3>
<p class="body" style="margin-top:12px">‘제주 공항 근처 맛집’처럼 실제로 찾는 말로 잡습니다.</p>
</div>
<div class="card">
<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/></svg>
<h3 class="ct push">저장하고 싶은 정보</h3>
<p class="body" style="margin-top:12px">위치·메뉴·가격처럼 방문에 필요한 정보를 담습니다.</p>
</div>
<div class="card">
<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
<h3 class="ct push">꾸준한 업로드</h3>
<p class="body" style="margin-top:12px">공식계정에 매주 올려 계정 신뢰를 쌓습니다.</p>
</div>
</div>
<div class="total">
<div class="total-l">
<p class="tl">검색에 남는 콘텐츠</p>
<p class="tn">캠페인이 끝나도 게시물은 검색 결과에 남습니다</p>
</div>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">(주) 플랜더</p>
<p class="pg">12</p>
</section>
</div>
<div class="frame" data-n="13" hidden>
<section id="xhs-ads">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국마케팅 서비스 소개서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">04 서비스</p>
<h2 class="title">샤오홍슈 광고 집행</h2>
</div>
<p class="lead">샤오홍슈 공식 광고 도구 세 가지를<br>매장 상황에 맞게 운영합니다.</p>
</div>
<div class="stack">
<div class="cols">
<div class="card">
<p class="klabel">인플루언서 공식 협업</p>
<h3 class="ct" style="margin-top:12px">푸공잉 <span class="dim">蒲公英</span></h3>
<div class="hr" style="margin-top:26px"></div>
<div class="list" style="margin-top:22px">
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;샤오홍슈 공식 인플루언서 협업 플랫폼</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;왕홍 섭외와 진행을 플랫폼 안에서 관리</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;협찬 게시물에 광고 표기를 붙여 진행</p>
</div>
<p class="chip push">왕홍·팸투어를 진행할 때</p>
</div>
<div class="card">
<p class="klabel">게시물 부스팅</p>
<h3 class="ct" style="margin-top:12px">슈탸오 <span class="dim">薯条</span></h3>
<div class="hr" style="margin-top:26px"></div>
<div class="list" style="margin-top:22px">
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;이미 올린 게시물의 노출을 늘리는 도구</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;반응이 좋은 후기를 골라 더 넓게 노출</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;소액으로 시작해 반응을 확인</p>
</div>
<p class="chip push">후기가 쌓였을 때</p>
</div>
<div class="card">
<p class="klabel">피드·검색 광고</p>
<h3 class="ct" style="margin-top:12px">쥐광 <span class="dim">聚光</span></h3>
<div class="hr" style="margin-top:26px"></div>
<div class="list" style="margin-top:22px">
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;피드와 검색 결과에 노출되는 광고</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;손님이 찾는 검색어에 매장을 노출</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;노출·클릭 데이터를 보며 운영</p>
</div>
<p class="chip push">시즌·행사에 집중할 때</p>
</div>
</div>
<div class="total">
<div class="total-l">
<p class="tl">루비AI 운영 방식</p>
<p class="tn">콘텐츠를 먼저 쌓고, 반응이 좋은 게시물에 광고를 더합니다</p>
</div>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">(주) 플랜더</p>
<p class="pg">13</p>
</section>
</div>
<div class="frame" data-n="14" hidden>
<section id="xhs-ads-flow">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국마케팅 서비스 소개서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">04 서비스</p>
<h2 class="title">콘텐츠에 <span class="pk">광고를 더하는 순서</span></h2>
</div>
<p class="lead">광고만 따로 하지 않고,<br>쌓인 콘텐츠 위에 더합니다.</p>
</div>
<div class="stack">
<div class="cols" style="gap:20px">
<div class="card" style="padding:32px 30px">
<p class="klabel">01 · 푸공잉</p>
<h3 class="ct push">콘텐츠 만들기</h3>
<p class="body" style="margin-top:12px">왕홍·체험단과 협업해 콘텐츠를 먼저 만듭니다.</p>
</div>
<div class="card" style="padding:32px 30px">
<p class="klabel">02 · 슈탸오</p>
<h3 class="ct push">반응 확인</h3>
<p class="body" style="margin-top:12px">소액으로 노출해 보고, 반응이 좋은 게시물을 고릅니다.</p>
</div>
<div class="card" style="padding:32px 30px">
<p class="klabel">03 · 쥐광</p>
<h3 class="ct push">검색·피드 광고</h3>
<p class="body" style="margin-top:12px">손님이 찾는 검색어와 피드에 고른 게시물을 노출합니다.</p>
</div>
<div class="card" style="padding:32px 30px">
<p class="klabel">04</p>
<h3 class="ct push">결과 공유</h3>
<p class="body" style="margin-top:12px">노출과 클릭 결과를 정리해 다음 운영에 반영합니다.</p>
</div>
</div>
<div class="total">
<div class="total-l">
<p class="tl">광고의 역할</p>
<p class="tn">후기와 공식계정이 있어야, 광고를 본 손님이 믿고 방문합니다</p>
</div>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">(주) 플랜더</p>
<p class="pg">14</p>
</section>
</div>
<div class="frame" data-n="15" hidden>
<section id="xhs-growth">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국마케팅 서비스 소개서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">04 서비스</p>
<h2 class="title">효과는 <span class="pk">쌓이면서</span> 커집니다</h2>
</div>
<p class="lead">한 번의 노출보다,<br>꾸준히 쌓인 후기가 힘을 냅니다.</p>
</div>
<div class="stack">
<div style="flex:1;display:flex">
<div class="card">
<p class="klabel">1~2개월</p>
<h3 class="ct" style="margin-top:15px">콘텐츠를 쌓는 시기</h3>
<div class="list" style="margin-top:26px">
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;체험단 방문과 후기 업로드</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;공식계정 등록과 첫 게시물</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;따중디엔핑 매장 꾸미기</p>
</div>
<div class="hr push"></div>
<div class="bottom">
<p class="small">단계</p>
<p class="strong">쌓기</p>
</div>
</div>
<p class="plus">→</p>
<div class="card">
<p class="klabel">3개월부터</p>
<h3 class="ct" style="margin-top:15px">검색 유입이 늘어나는 시기</h3>
<div class="list" style="margin-top:26px">
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;쌓인 게시물이 검색에 노출</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;후기를 본 손님이 공식계정 확인</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;저장과 공유로 추가 확산</p>
</div>
<div class="hr push"></div>
<div class="bottom">
<p class="small">단계</p>
<p class="strong">검색 노출</p>
</div>
</div>
<p class="plus">→</p>
<div class="card">
<p class="klabel">6개월부터</p>
<h3 class="ct" style="margin-top:15px">유입이 자리 잡는 시기</h3>
<div class="list" style="margin-top:26px">
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;검색으로 들어오는 꾸준한 유입</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;리뷰와 별점 누적</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;공식계정 신뢰도 안정</p>
</div>
<div class="hr push"></div>
<div class="bottom">
<p class="small">단계</p>
<p class="strong">안정</p>
</div>
</div>
</div>
<div class="total">
<div class="total-l">
<p class="tl">기간 안내</p>
<p class="tn">업종·지역·운영 빈도에 따라 달라집니다</p>
</div>
<p class="tn">실적을 보장하는 수치는 아닙니다</p>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">기간은 샤오홍슈 운영에서 일반적으로 안내되는 흐름이며, 매장마다 다를 수 있습니다.</p>
<p class="pg">15</p>
</section>
</div>
<div class="frame" data-n="16" hidden>
<section id="season">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국마케팅 서비스 소개서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">04 서비스</p>
<h2 class="title">중국 관광 수요는 1년에 <span class="pk">세 번</span> 몰립니다</h2>
</div>
<p class="lead">시즌 직전에 콘텐츠를 다시 채우고,<br>고객은 시즌마다 다시 계약합니다.</p>
</div>
<div class="stack">
<div class="season">
<div class="axis"></div>
<div class="peak" style="left:220px;width:66px"></div>
<div class="sea" style="left:123px">
<p class="sea-chip">콘텐츠 채우기</p>
<h3 class="ct" style="margin-top:10px">춘절</h3>
<p class="sea-d">2월</p>
</div>
<div class="peak" style="left:597px;width:67px"></div>
<div class="sea" style="left:500px">
<p class="sea-chip">콘텐츠 채우기</p>
<h3 class="ct" style="margin-top:10px">노동절</h3>
<p class="sea-d">5월 초</p>
</div>
<div class="peak" style="left:1259px;width:66px"></div>
<div class="sea" style="left:1162px">
<p class="sea-chip">콘텐츠 채우기</p>
<h3 class="ct" style="margin-top:10px">국경절</h3>
<p class="sea-d">10월 초</p>
</div>
<p class="mon" style="left:28px">1월</p>
<p class="mon" style="left:293px">3월</p>
<p class="mon" style="left:557px">5월</p>
<p class="mon" style="left:822px">7월</p>
<p class="mon" style="left:1087px">9월</p>
<p class="mon" style="left:1351px">11월</p>
</div>
<div class="cols">
<div class="card">
<svg class="ico" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#EC4899" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
<h3 class="ct push">후기는 시간이 지나면 밀립니다</h3>
<p class="body" style="margin-top:12px">새 후기가 없으면 현지 앱 검색 순위가 내려갑니다. 시즌 직전에 다시 채워야 합니다.</p>
</div>
<div class="card">
<svg class="ico" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#EC4899" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.800-1.600"/></svg>
<h3 class="ct push">시즌마다 경쟁이 늘어납니다</h3>
<p class="body" style="margin-top:12px">같은 상권 매장들이 시즌 직전에 동시에 광고를 늘립니다.</p>
</div>
<div class="card card-pk">
<svg class="ico" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#EC4899" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 9-9 9.750 9.750 0 0 1 6.740 2.740L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.750 9.750 0 0 1-6.740-2.740L3 16"/><path d="M8 16H3v5"/></svg>
<h3 class="ct push">실제로 다시 계약합니다</h3>
<p class="big">90%</p>
<p class="body">직전 시즌 고객 재계약률</p>
</div>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">(주)플랜더 · 시즌 일정은 2027년 기준, 재계약률은 직전 시즌 고객 기준</p>
<p class="pg">16</p>
</section>
</div>
<div class="frame" data-n="17" hidden>
<section id="dianping">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국마케팅 서비스 소개서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">04 서비스</p>
<h2 class="title">따중디엔핑 매장 활성화</h2>
</div>
<p class="lead">같은 매장도 ‘인기 매장’으로 보이게 만듭니다.</p>
</div>
<div class="cols">
<div class="card" style="flex-direction:row;align-items:center;gap:44px">
<img decoding="async" class="shot" src="/china-marketing/dianping-before.jpg" alt="꾸미기 전 따중디엔핑 매장 페이지: 사진 한 장과 기본 정보만 있음" style="width:271px;height:520px">
<div class="grow" style="display:flex;flex-direction:column">
<p class="klabel">BEFORE</p>
<h3 class="ct" style="margin-top:15px;padding-bottom:22px">매장 꾸미기 전</h3>
<div class="kv"><p class="body">홍보 영상</p><p class="v">없음</p></div>
<div class="kv"><p class="body">쿠폰 기능</p><p class="v">없음</p></div>
<div class="kv"><p class="body">상단 노출</p><p class="v">안 됨</p></div>
<div class="kv"><p class="body">손님의 인식</p><p class="v">비인기 매장</p></div>
</div>
</div>
<div class="card card-pk" style="flex-direction:row;align-items:center;gap:44px">
<img decoding="async" class="shot" src="/china-marketing/dianping-after.jpg" alt="꾸민 뒤 따중디엔핑 매장 페이지: 홍보 영상과 단체구매 쿠폰이 보임" style="width:264px;height:520px">
<div class="grow" style="display:flex;flex-direction:column">
<p class="klabel">AFTER</p>
<h3 class="ct" style="margin-top:15px;padding-bottom:22px">매장 꾸미기 후</h3>
<div class="kv" style="border-top-color:#7E2954"><p class="body">홍보 영상</p><p class="v">등록</p></div>
<div class="kv" style="border-top-color:#7E2954"><p class="body">쿠폰(단체구매)</p><p class="v">판매</p></div>
<div class="kv" style="border-top-color:#7E2954"><p class="body">상단 노출</p><p class="v">가능</p></div>
<div class="kv" style="border-top-color:#7E2954"><p class="body">손님의 인식</p><p class="v pk">인기 매장</p></div>
</div>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">화면은 따중디엔핑 매장 페이지 예시이며, 전·후는 서로 다른 매장입니다.</p>
<p class="pg">17</p>
</section>
</div>
<div class="frame" data-n="18" hidden>
<section id="rank">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국마케팅 서비스 소개서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">05 실적</p>
<h2 class="title">따중디엔핑 카테고리 1등</h2>
</div>
<p class="lead">함께한 매장 5곳이 카테고리 1등을 유지하고 있습니다.</p>
</div>
<div class="cols" style="gap:20px">
<div class="card" style="padding:28px">
<img decoding="async" class="shot" src="/china-marketing/rank-1.jpg" alt="소곰 제주공항점 따중디엔핑 매장 페이지" style="align-self:center;width:240px;height:478px">
<p class="v" style="margin-top:18px">소곰(제주공항점)</p>
<p class="chip" style="margin-top:9px">공항맛집 1등</p>
</div>
<div class="card" style="padding:28px">
<img decoding="async" class="shot" src="/china-marketing/rank-2.jpg" alt="육가대표 따중디엔핑 매장 페이지" style="align-self:center;width:240px;height:478px">
<p class="v" style="margin-top:18px">육가대표</p>
<p class="chip" style="margin-top:9px">한우고깃집 1등</p>
</div>
<div class="card" style="padding:28px">
<img decoding="async" class="shot" src="/china-marketing/rank-3.jpg" alt="수일통닭 남녕점 따중디엔핑 매장 페이지" style="align-self:center;width:240px;height:478px">
<p class="v" style="margin-top:18px">수일통닭 남녕점</p>
<p class="chip" style="margin-top:9px">치킨맛집 1등</p>
</div>
<div class="card" style="padding:28px">
<img decoding="async" class="shot" src="/china-marketing/rank-4.jpg" alt="황금장어 황금한우 따중디엔핑 매장 페이지" style="align-self:center;width:240px;height:478px">
<p class="v" style="margin-top:18px">황금장어 황금한우</p>
<p class="chip" style="margin-top:9px">장어맛집 1등</p>
</div>
<div class="card" style="padding:28px">
<img decoding="async" class="shot" src="/china-marketing/rank-5.jpg" alt="성산을본갈치 따중디엔핑 매장 페이지" style="align-self:center;width:240px;height:478px">
<p class="v" style="margin-top:18px">성산을본갈치</p>
<p class="chip" style="margin-top:9px">갈치맛집 1등</p>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">(주)플랜더 운영 실적 · 따중디엔핑 음식점 카테고리 기준</p>
<p class="pg">18</p>
</section>
</div>
<div class="frame" data-n="19" hidden>
<section id="team">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국마케팅 서비스 소개서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">06 일하는 방식</p>
<h2 class="title">직접 소통하고 직접 만듭니다</h2>
</div>
<p class="lead">번역·대행 업체를 거치지 않습니다.</p>
</div>
<div class="g2">
<div class="card">
<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/></svg>
<h3 class="ct push">중국마케팅 전담 매니저</h3>
<p class="body" style="margin-top:12px">해외 유학·대기업 출신 매니저가 중국 현지와 직접 소통합니다.</p>
</div>
<div class="card">
<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>
<h3 class="ct push">중국 현지 MCN 제휴</h3>
<p class="body" style="margin-top:12px">현지 MCN과 제휴해, 효과가 확인된 인플루언서 리스트로 진행합니다.</p>
</div>
<div class="card">
<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
<h3 class="ct push">실시간 일정 공유</h3>
<p class="body" style="margin-top:12px">체험단 방문 일정을 실시간으로 공유하고, 이슈는 바로 보고합니다.</p>
</div>
<div class="card">
<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
<h3 class="ct push">중국인 전용 홍보물 제작</h3>
<p class="body" style="margin-top:12px">자체 브랜드디자인 팀이 메뉴판·이벤트 배너·온라인 콘텐츠를 만듭니다.</p>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">(주) 플랜더</p>
<p class="pg">19</p>
</section>
</div>
<div class="frame" data-n="20" hidden>
<section id="clients">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국마케팅 서비스 소개서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">07 고객사</p>
<h2 class="title">함께하는 고객사</h2>
</div>
<p class="lead">식당부터 브랜드 매장까지 함께하고 있습니다.</p>
</div>
<div class="paper">
<img decoding="async" src="/china-marketing/clients.jpg" alt="고객사 로고 여덟 곳: 스노우피크, 소곰, 장미족발, 논다, 미쓰족발, 황금장어, 포토이즘, 금돈상회" style="width:1290px;height:550px;object-fit:contain">
</div>
<div class="foot-line"></div>
<p class="foot">로고는 각 고객사의 자산입니다.</p>
<p class="pg">20</p>
</section>
</div>
<div class="frame" data-n="21" hidden>
<section id="price">
<svg class="bg" width="1920" height="1080" viewBox="0 0 1920 1080"><defs><radialGradient id="glow-price" cx="1635" cy="230" r="780" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#EC4899" stop-opacity="0.24"/><stop offset="0.45" stop-color="#EC4899" stop-opacity="0.09"/><stop offset="1" stop-color="#EC4899" stop-opacity="0"/></radialGradient></defs><rect width="1920" height="1080" fill="url(#glow-price)"/></svg>
<img decoding="async" class="year" src="/china-marketing/year-2027.svg" alt="">
<h1 class="hero cover-title">중국마케팅<br>상품 가격 안내</h1>
<div class="cover-line"></div>
<p class="cover-l">모든 상품가격은 부가세 별도</p>
<p class="cover-r">(주) 플랜더</p>
</section>
</div>
<div class="frame" data-n="22" hidden>
<section id="price-allinone">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국마케팅 서비스 소개서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">08 요금 · 올인원 서비스</p>
<h2 class="title">중국마케팅 가격안내</h2>
</div>
<p class="lead">샤오홍슈 체험단, 샤오홍슈 공식계정 관리,<br>따중디엔핑 매장 개통과 활성화로 구성</p>
</div>
<div class="stack">
<div style="flex:1;display:flex">
<div class="card">
<p class="klabel">구성 1</p>
<h3 class="ct" style="margin-top:12px">샤오홍슈 체험단</h3>
<div class="list" style="margin-top:18px">
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;체험단 10팀 이상</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;영상과 사진 촬영</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;체험단 팔로워 1천부터 10만까지</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;따중디엔핑 리뷰 포함</p>
</div>
<div class="hr push"></div>
<div class="bottom">
<p class="small">상품가격</p>
<div class="pr"><p class="num">2,000,000</p><p class="won">원</p></div>
</div>
</div>
<p class="plus">+</p>
<div class="card">
<p class="klabel">구성 2</p>
<h3 class="ct" style="margin-top:12px">샤오홍슈 공식계정 관리</h3>
<div class="list" style="margin-top:18px">
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;공식계정(블루 V) 등록과 계정 관리</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;매장 직접 방문 촬영</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;주 1회부터 2회까지 업로드</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;CS 운영</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;1개월 운영 기준</p>
</div>
<div class="hr push"></div>
<div class="bottom">
<p class="small">상품가격</p>
<div class="pr"><p class="num">800,000</p><p class="won">원</p></div>
</div>
</div>
<p class="plus">+</p>
<div class="card">
<p class="klabel">구성 3</p>
<h3 class="ct" style="margin-top:12px">따중디엔핑 매장 개통과 활성화</h3>
<div class="list" style="margin-top:18px">
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;따중디엔핑 고급형 1년</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;매장 꾸미기</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;쿠폰(단체구매)</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;리뷰와 가게 노출 순위 관리</p>
</div>
<div class="hr push"></div>
<div class="bottom">
<p class="small">상품가격</p>
<div class="pr"><p class="num">600,000</p><p class="won">원</p></div>
</div>
</div>
</div>
<div class="total">
<div class="total-l">
<p class="tl">올인원 서비스 합계</p>
<p class="tn">구성 1, 구성 2, 구성 3을 더한 1회 요금</p>
</div>
<div class="pr"><p class="num-xl">3,400,000</p><p class="won-xl">원</p></div>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">모든 상품가격은 부가세 별도 · 올인원 서비스는 1회 요금 · 공식계정 관리는 1개월 기준</p>
<p class="pg">22</p>
</section>
</div>
<div class="frame" data-n="23" hidden>
<section id="price-xhs">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국마케팅 서비스 소개서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">08 요금 · 샤오홍슈</p>
<h2 class="title">샤오홍슈 상품</h2>
</div>
<p class="lead">체험단, 팸투어, 왕홍투어, 공식 계정 등록, 광고 집행</p>
</div>
<div class="rows">
<div class="r" style="height:108px">
<div class="rn"><p class="strong">샤오홍슈 체험단</p><p class="chip">팔로워 1천 이상</p></div>
<p class="rd">체험단 10팀, 사진과 영상</p>
<div class="pr"><p class="num">1,000,000</p><p class="won">원</p></div>
</div>
<div class="r" style="height:108px">
<div class="rn"><p class="strong">샤오홍슈 체험단</p><p class="chip">팔로워 1만 이상</p></div>
<p class="rd">체험단 10팀, 사진과 영상</p>
<div class="pr"><p class="num">3,000,000</p><p class="won">원</p></div>
</div>
<div class="r" style="height:108px">
<div class="rn"><p class="strong">샤오홍슈 팸투어(4인)</p><p class="chip">팔로워 1만 이상</p></div>
<p class="rd">체험단 1팀, 브이로그 방식 촬영, 4개 계정에 업로드<br>업체마다 20초부터 30초까지 촬영</p>
<div class="pr"><p class="num">2,500,000</p><p class="won">원</p></div>
</div>
<div class="r" style="height:108px">
<div class="rn"><p class="strong">샤오홍슈 왕홍투어</p><p class="chip">팔로워 20만 이상</p></div>
<p class="rd">왕홍 1팀, 단독 촬영<br>브이로그 방식 촬영 선택 가능</p>
<p class="nego">가격 협의</p>
</div>
<div class="r" style="height:108px">
<div class="rn"><p class="strong">샤오홍슈 공식 계정</p><p class="chip-n">1년</p></div>
<p class="rd">공식계정(블루 V) 계정 등록</p>
<div class="pr"><p class="num">300,000</p><p class="won">원</p></div>
</div>
<div class="r" style="height:108px">
<div class="rn"><p class="strong">샤오홍슈 광고 집행</p><p class="chip-n">푸공잉·슈탸오·쥐광</p></div>
<p class="rd">공식 협업, 게시물 부스팅, 피드·검색 광고 운영<br>광고 예산과 운영 범위에 따라 견적</p>
<p class="nego">가격 협의</p>
</div>
<div class="hr"></div>
</div>
<div class="foot-line"></div>
<p class="foot">모든 상품가격은 부가세 별도</p>
<p class="pg">23</p>
</section>
</div>
<div class="frame" data-n="24" hidden>
<section id="price-dianping">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국마케팅 서비스 소개서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">08 요금 · 따중디엔핑</p>
<h2 class="title">따중디엔핑 매장 입점 상품</h2>
</div>
<p class="lead">기본형과 고급형(1년), 업종별 가격</p>
</div>
<div class="rows">
<div class="r">
<div class="rn"><p class="strong">매장 입점 기본형</p></div>
<p class="rd">매장 계정 등록(영업시간, 주소, 전화번호, 리뷰와 별점 관리)</p>
<div class="pr"><p class="num">100,000</p><p class="won">원</p></div>
</div>
<div class="r">
<div class="rn"><p class="strong">매장 입점 고급형(1년) / 식당</p><p class="chip">쿠폰(단체구매) 상품 진행 시에만 가능</p></div>
<p class="rd">매장 계정 등록(영업시간, 주소, 전화번호, 리뷰와 별점 관리)<br>매장 꾸미기 지원, 순위와 노출 관리</p>
<div class="pr"><p class="num">1,000,000</p><p class="won">원</p></div>
</div>
<div class="r">
<div class="rn"><p class="strong">매장 입점 고급형(1년) / 식당</p></div>
<p class="rd">매장 계정 등록(영업시간, 주소, 전화번호, 리뷰와 별점 관리)<br>매장 꾸미기 지원, 순위와 노출 관리</p>
<div class="pr"><p class="num">1,500,000</p><p class="won">원</p></div>
</div>
<div class="r">
<div class="rn"><p class="strong">매장 입점 고급형(1년) / 일반상점</p></div>
<p class="rd">매장 계정 등록(영업시간, 주소, 전화번호, 리뷰와 별점 관리)<br>매장 꾸미기 지원, 순위와 노출 관리</p>
<div class="pr"><p class="num">1,500,000</p><p class="won">원</p></div>
</div>
<div class="r">
<div class="rn"><p class="strong">매장 입점 고급형(1년) / 병원</p></div>
<p class="rd">매장 계정 등록(영업시간, 주소, 전화번호, 리뷰와 별점 관리)<br>매장 꾸미기 지원, 고객 예약 기능 지원</p>
<div class="pr"><p class="num">2,500,000</p><p class="won">원</p></div>
</div>
<div class="hr"></div>
</div>
<div class="foot-line"></div>
<p class="foot">모든 상품가격은 부가세 별도</p>
<p class="pg">24</p>
</section>
</div>
<div class="frame" data-n="25" hidden>
<section id="price-all">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국마케팅 서비스 소개서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">08 요금 · 전체 단가</p>
<h2 class="title">단가표</h2>
</div>
<p class="lead">모든 상품가격은 부가세 별도</p>
</div>
<div class="cols">
<div class="card" style="padding:28px 33px">
<p class="klabel">올인원 서비스</p>
<div class="hr" style="margin-top:17px"></div>
<div class="pl">
<div class="pl-l"><p class="pn">샤오홍슈 체험단</p><p class="ps">10팀 이상, 따중디엔핑 리뷰 포함</p></div>
<p class="pp">2,000,000원</p>
</div>
<div class="pl">
<div class="pl-l"><p class="pn">샤오홍슈 공식계정 관리</p><p class="ps">공식계정(블루 V) 등록과 관리</p></div>
<p class="pp">800,000원</p>
</div>
<div class="pl">
<div class="pl-l"><p class="pn">따중디엔핑 매장 개통과 활성화</p><p class="ps">고급형 1년, 쿠폰(단체구매)</p></div>
<p class="pp">600,000원</p>
</div>
<div class="hr-pk push"></div>
<div class="bottom" style="padding:26px 0 8px">
<p class="v">올인원 서비스 합계</p>
<p class="pp-xl">3,400,000원</p>
</div>
</div>
<div class="card" style="padding:28px 33px">
<p class="klabel">샤오홍슈</p>
<div class="hr" style="margin-top:17px"></div>
<div class="pl" style="height:92px">
<div class="pl-l"><p class="pn">체험단 10팀</p><p class="ps">팔로워 1천 이상</p></div>
<p class="pp">1,000,000원</p>
</div>
<div class="pl" style="height:92px">
<div class="pl-l"><p class="pn">체험단 10팀</p><p class="ps">팔로워 1만 이상</p></div>
<p class="pp">3,000,000원</p>
</div>
<div class="pl" style="height:92px">
<div class="pl-l"><p class="pn">팸투어(4인)</p><p class="ps">팔로워 1만 이상</p></div>
<p class="pp">2,500,000원</p>
</div>
<div class="pl" style="height:92px">
<div class="pl-l"><p class="pn">왕홍투어</p><p class="ps">팔로워 20만 이상</p></div>
<p class="pp">가격 협의</p>
</div>
<div class="pl" style="height:92px">
<div class="pl-l"><p class="pn">공식 계정 등록</p><p class="ps">1년</p></div>
<p class="pp">300,000원</p>
</div>
<div class="pl" style="height:92px;border-bottom:none">
<div class="pl-l"><p class="pn">광고 집행</p><p class="ps">푸공잉·슈탸오·쥐광</p></div>
<p class="pp">가격 협의</p>
</div>
</div>
<div class="card" style="padding:28px 33px">
<p class="klabel">따중디엔핑 매장 입점</p>
<div class="hr" style="margin-top:17px"></div>
<div class="pl">
<div class="pl-l"><p class="pn">기본형</p><p class="ps">매장 계정 등록</p></div>
<p class="pp">100,000원</p>
</div>
<div class="pl">
<div class="pl-l"><p class="pn">고급형(1년) / 식당</p><p class="ps">쿠폰(단체구매) 상품 진행 시</p></div>
<p class="pp">1,000,000원</p>
</div>
<div class="pl">
<div class="pl-l"><p class="pn">고급형(1년) / 식당</p></div>
<p class="pp">1,500,000원</p>
</div>
<div class="pl">
<div class="pl-l"><p class="pn">고급형(1년) / 일반상점</p></div>
<p class="pp">1,500,000원</p>
</div>
<div class="pl" style="border-bottom:none">
<div class="pl-l"><p class="pn">고급형(1년) / 병원</p><p class="ps">고객 예약 기능 지원</p></div>
<p class="pp">2,500,000원</p>
</div>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">모든 상품가격은 부가세 별도 · 올인원 서비스는 1회 요금 · 공식계정 관리는 1개월 기준</p>
<p class="pg">25</p>
</section>
</div>
<div class="frame" data-n="26" hidden>
<section id="process">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국마케팅 서비스 소개서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">09 진행 과정</p>
<h2 class="title">상담부터 결과 공유까지</h2>
</div>
<p class="lead">다섯 단계로 진행합니다.</p>
</div>
<div class="stack">
<div class="cols" style="gap:20px">
<div class="card" style="padding:32px 30px">
<p class="klabel">01</p>
<h3 class="ct push">상담</h3>
<p class="body" style="margin-top:12px">매장과 목표를 듣고 맞는 상품을 제안합니다.</p>
</div>
<div class="card" style="padding:32px 30px">
<p class="klabel">02</p>
<h3 class="ct push">계약·준비</h3>
<p class="body" style="margin-top:12px">상품을 확정하고 계정 등록에 필요한 자료를 받습니다.</p>
</div>
<div class="card" style="padding:32px 30px">
<p class="klabel">03</p>
<h3 class="ct push">계정 개통</h3>
<p class="body" style="margin-top:12px">샤오홍슈 공식계정과 따중디엔핑 매장을 엽니다.</p>
</div>
<div class="card" style="padding:32px 30px">
<p class="klabel">04</p>
<h3 class="ct push">체험단 진행</h3>
<p class="body" style="margin-top:12px">방문 일정을 공유하고 촬영과 업로드를 진행합니다.</p>
</div>
<div class="card" style="padding:32px 30px">
<p class="klabel">05</p>
<h3 class="ct push">운영·공유</h3>
<p class="body" style="margin-top:12px">리뷰와 노출 순위를 관리하고 결과를 공유합니다.</p>
</div>
</div>
<div class="total">
<div class="total-l">
<p class="tl">진행 중 일정과 이슈</p>
<p class="tn">담당자가 실시간으로 공유합니다</p>
</div>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">(주) 플랜더</p>
<p class="pg">26</p>
</section>
</div>
<div class="frame" data-n="27" hidden>
<section id="closing">
<svg class="bg" width="1920" height="1080" viewBox="0 0 1920 1080"><defs><radialGradient id="glow-closing" cx="1635" cy="230" r="780" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#EC4899" stop-opacity="0.24"/><stop offset="0.45" stop-color="#EC4899" stop-opacity="0.09"/><stop offset="1" stop-color="#EC4899" stop-opacity="0"/></radialGradient></defs><rect width="1920" height="1080" fill="url(#glow-closing)"/></svg>
<img decoding="async" src="/china-marketing/logo-white.svg" alt="Luby" style="position:absolute;left:145px;top:104px;width:176px;height:56px;object-fit:contain">
<h1 class="hero" style="position:absolute;left:145px;top:470px;width:1200px">감사합니다</h1>
<p class="lead" style="position:absolute;left:145px;top:622px;width:1200px;text-align:left">상담과 견적 문의는 아래 연락처로 받습니다.</p>
<div style="position:absolute;left:145px;top:712px;width:900px;height:170px;display:flex;gap:24px">
<div class="card" style="padding:30px 37px;gap:8px">
<p class="small">(주)플랜더 이동욱 대표</p>
<h3 class="ct"><a class="tel" href="tel:01028528248">010-2852-8248</a></h3>
</div>
<div class="card" style="padding:30px 37px;gap:8px">
<p class="small">(주)플랜더 최승우 실장</p>
<h3 class="ct"><a class="tel" href="tel:01067484554">010-6748-4554</a></h3>
</div>
</div>
<div class="cover-line"></div>
<p class="cover-l">luby.im · www.plander.io</p>
<p class="cover-r">(주) 플랜더</p>
</section>
</div>
</main>
<nav class="bar" aria-label="슬라이드 이동">
<span class="bar-title">루비AI 중국마케팅 서비스 소개서 2027</span>
<button type="button" id="prev" aria-label="이전 슬라이드"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></button>
<span class="bar-count" id="count" aria-live="polite">01 / 27</span>
<button type="button" id="next" aria-label="다음 슬라이드"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button>
<button type="button" id="full" aria-label="전체 화면"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg></button>
</nav>
<script>
(function () {
  var W = 1920, H = 1080;
  var root = document.documentElement;
  var main = document.getElementById("deck");
  var bar = document.querySelector(".bar");
  var frames = Array.prototype.slice.call(document.querySelectorAll(".frame"));
  var prev = document.getElementById("prev"), next = document.getElementById("next");
  var full = document.getElementById("full"), count = document.getElementById("count");
  var total = frames.length, cur = 0, mode = "";

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function fromHash() { var n = parseInt(location.hash.slice(1), 10); return n >= 1 && n <= total ? n - 1 : 0; }

  function render() {
    frames.forEach(function (f, i) { f.hidden = mode === "deck" && i !== cur; });
    count.textContent = pad(cur + 1) + " / " + pad(total);
    prev.disabled = cur === 0;
    next.disabled = cur === total - 1;
  }
  function go(i) {
    i = Math.max(0, Math.min(total - 1, i));
    if (i === cur) return;
    cur = i;
    render();
    history.replaceState(null, "", "#" + (cur + 1));
  }
  function layout() {
    var vw = root.clientWidth, vh = window.innerHeight;
    if (!vw || !vh) return; // 숨겨진 탭에서 열리면 크기가 0 — 보이게 될 때 resize 로 다시 맞춘다
    var m = vw < vh ? "scroll" : "deck";
    if (m !== mode) { mode = m; root.setAttribute("data-mode", m); render(); }
    var s = m === "deck" ? Math.min(vw / W, (vh - bar.offsetHeight) / H) : vw / W;
    root.style.setProperty("--s", String(s));
    if (m === "scroll" && cur > 0) frames[cur].scrollIntoView();
  }

  // 표지 캡처는 그림이 준비된 뒤에 펼친다(늦어도 2.5초 뒤에는 펼친다)
  var fan = document.querySelector(".fan");
  if (fan) {
    var imgs = Array.prototype.slice.call(fan.querySelectorAll("img")), left = imgs.length;
    var open = function () { fan.classList.remove("fan-hold"); };
    var one = function () { left -= 1; if (left <= 0) open(); };
    fan.classList.add("fan-hold");
    imgs.forEach(function (im) {
      if (im.complete) one(); else { im.addEventListener("load", one); im.addEventListener("error", one); }
    });
    setTimeout(open, 2500);
  }

  cur = fromHash();
  layout();
  window.addEventListener("resize", layout);
  window.addEventListener("hashchange", function () { var i = fromHash(); if (i !== cur) { cur = i; render(); } });
  prev.addEventListener("click", function () { go(cur - 1); });
  next.addEventListener("click", function () { go(cur + 1); });
  if (!document.fullscreenEnabled) full.hidden = true;
  full.addEventListener("click", function () {
    if (document.fullscreenElement) document.exitFullscreen(); else root.requestFullscreen();
  });
  document.addEventListener("keydown", function (e) {
    if (mode !== "deck" || e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key;
    if (k === "ArrowRight" || k === "ArrowDown" || k === "PageDown" || k === " ") { e.preventDefault(); go(cur + 1); }
    else if (k === "ArrowLeft" || k === "ArrowUp" || k === "PageUp") { e.preventDefault(); go(cur - 1); }
    else if (k === "Home") go(0);
    else if (k === "End") go(total - 1);
  });
  main.addEventListener("click", function (e) {
    if (mode !== "deck" || e.target.closest("a")) return;
    go(e.clientX < root.clientWidth * 0.3 ? cur - 1 : cur + 1);
  });
  var x0 = null, y0 = 0;
  main.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  main.addEventListener("touchend", function (e) {
    if (mode !== "deck" || x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) { e.preventDefault(); go(dx < 0 ? cur + 1 : cur - 1); }
  });
})();
</script>
</body>
</html>
`;
