// 루비AI 중국 환자 마케팅 병원 제안서 2027 — 웹 덱(슬라이드 17장을 한 문서로 묶은 것).
// 슬라이드 원본은 피그마 슬라이드(3KEJSfsaovYEVBN2Tnapkt)이고, 이 파일은 그 웹 사본이다.
// 문구·요금을 고칠 때는 피그마와 이 파일을 함께 고친다. 이미지는 /china-marketing 덱과 같이 public/china-marketing/ 을 쓴다.
export const DECK_HTML = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>루비AI 중국 환자 마케팅 병원 제안서 2027</title>
<meta name="description" content="샤오홍슈 체험단부터 따중디엔핑 병원 페이지까지, 대행 없이 직접 실행합니다.">
<meta property="og:type" content="website">
<meta property="og:site_name" content="루비AI">
<meta property="og:title" content="루비AI 중국 환자 마케팅 병원 제안서 2027">
<meta property="og:description" content="샤오홍슈 체험단부터 따중디엔핑 병원 페이지까지, 대행 없이 직접 실행합니다.">
<meta property="og:image" content="https://luby.im/china-marketing/hospital-og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="675">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0A0A0B">
<link rel="icon" href="/icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@300;700;800&family=Noto+Sans+KR:wght@400;500;700;900&display=swap">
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

/* ── 병원 제안서에서 더한 것 ── */
.cross { position: absolute; left: 1495px; top: 160px; width: 280px; height: 280px; overflow: visible; }
.hero-h { position: absolute; left: 145px; top: 679px; width: 1000px; font-size: 100px; line-height: 112px; letter-spacing: -5px; }
.head-l { flex: none; }
.head .lead { flex: none; width: auto; max-width: 780px; }
.side { flex: none; display: flex; flex-direction: column; gap: 24px; }
.ic { flex: none; width: 24px; height: 24px; }

/* 숫자 타일 */
.tile { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 4px; padding: 0 37px; background: var(--card); border: 2px solid var(--line); border-radius: 27px; }
.tile-pk { background: var(--pink-bg); border-color: var(--pink-line); }
.tile-n { font-family: Inter, 'Noto Sans KR', sans-serif; font-size: 56px; line-height: 66px; font-weight: 800; letter-spacing: -1.4px; color: var(--ink); }
.tile-t { font-size: 27px; line-height: 36px; font-weight: 700; color: var(--ink); }
.tile-s { font-size: 22px; line-height: 28px; color: var(--muted); }

/* 막대 차트 */
.chart { flex: 1; display: flex; justify-content: space-around; align-items: flex-end; padding: 0 30px; border-bottom: 2px solid var(--line); }
.bc { width: 300px; display: flex; flex-direction: column; align-items: center; }
.bc .chip, .bc .chip-n { align-self: center; margin-bottom: 10px; }
.bv { margin-bottom: 14px; font-family: Inter, 'Noto Sans KR', sans-serif; font-size: 48px; line-height: 56px; font-weight: 800; letter-spacing: -1px; color: var(--ink); }
.cbar { width: 220px; border-radius: 14px 14px 0 0; }
.chart-x { display: flex; justify-content: space-around; padding: 14px 30px 0; }
.chart-x p { width: 300px; text-align: center; font-size: 22px; line-height: 26px; color: var(--muted); }

/* 체크 목록 */
.ck { display: flex; align-items: center; gap: 12px; font-size: 26px; line-height: 38px; color: var(--ink-3); }
.ck svg { color: var(--pink); }
.ckrow { display: flex; align-items: center; gap: 16px; height: 78px; border-top: 2px solid var(--line-soft); font-size: 26px; line-height: 38px; color: var(--ink-3); }
.ckrow svg { flex: none; width: 30px; height: 30px; color: var(--muted); }
.card-pk .ckrow { border-top-color: var(--pink-line); color: var(--ink); }
.card-pk .ckrow svg { color: var(--pink); }

/* 비교 표 */
.mode { flex: 1; display: flex; align-items: center; gap: 24px; padding: 22px 37px; background: var(--card); border: 2px solid var(--line); border-radius: 27px; }
.mode svg { flex: none; width: 40px; height: 40px; color: var(--muted); }
.mode-pk { background: var(--pink-bg); border-color: var(--pink-line); }
.mode-pk svg { color: var(--pink); }
.mode-t { font-size: 30px; line-height: 40px; font-weight: 700; color: var(--ink); }
.mode-d { font-size: 24px; line-height: 34px; color: var(--ink-3); }
.cmp { display: grid; grid-template-columns: 300px 1fr 1fr; background: var(--card); border: 2px solid var(--line); border-radius: 27px; overflow: hidden; }
.cmp p { display: flex; align-items: center; height: 74px; padding: 0 32px; border-top: 2px solid var(--line-soft); font-size: 26px; line-height: 38px; }
.cmp p:nth-child(-n+3) { height: 70px; border-top: 0; }
.cmp p:nth-child(3n+1) { font-size: 27px; font-weight: 700; color: var(--ink); }
.cmp p:nth-child(3n+2) { border-left: 2px solid var(--line-soft); color: var(--muted); }
.cmp p:nth-child(3n) { background: var(--pink-bg); border-left: 2px solid var(--pink-line); border-top-color: #3A1A2A; font-weight: 700; color: var(--ink); }
.cmp p.ch { font-size: 22px; font-weight: 400; color: var(--muted); }
.cmp p.ch-a { font-size: 27px; font-weight: 700; color: var(--ink); }
.cmp p.ch-b { font-size: 27px; color: var(--pink); }

/* 번호가 있는 줄 · 칸 */
.numl { flex: none; width: 72px; font-family: Inter, sans-serif; font-size: 50px; line-height: 58px; font-weight: 300; color: var(--pink-line); }
.num88 { font-family: Inter, sans-serif; font-size: 88px; line-height: 96px; font-weight: 300; letter-spacing: -3px; color: var(--pink-line); }
.tt { font-size: 32px; line-height: 43px; font-weight: 700; letter-spacing: -0.5px; color: var(--ink); }
.td { font-size: 24px; line-height: 34px; color: var(--ink-3); }
.asset { flex: 1; display: flex; flex-direction: column; padding: 22px 0 14px; border-top: 2px solid var(--line); }

/* 기대 효과 */
.roas-l { margin-top: 16px; font-size: 20px; line-height: 24px; font-weight: 700; letter-spacing: 1px; color: var(--muted); }
.roas-n { font-family: Inter, sans-serif; font-size: 84px; line-height: 96px; font-weight: 800; letter-spacing: -3px; color: var(--ink); }
.kv2 { display: flex; justify-content: space-between; align-items: center; height: 64px; border-top: 2px solid var(--line-soft); }
.card-pk .kv2 { border-top-color: var(--pink-line); }
.kv2 p:first-child { font-size: 24px; line-height: 32px; color: var(--ink-3); }
.kv2 p:last-child { font-size: 27px; line-height: 36px; font-weight: 700; color: var(--ink); }

/* 진행 과정 */
.steps { flex: 1; display: flex; gap: 16px; }
.step { flex: 1; min-width: 0; display: flex; flex-direction: column; padding: 14px 18px 18px; background: var(--card); border: 2px solid var(--line); border-radius: 27px; }
.step-pk { background: var(--pink-bg); border-color: var(--pink-line); }
.step .numl { width: auto; }
.step-pk .numl { color: var(--pink); }
.thumb { height: 210px; margin-top: 8px; box-sizing: border-box; border-radius: 14px; overflow: hidden; background: var(--chip-bg); border: 2px solid var(--line); }
.step-pk .thumb { background: #1A0C14; border-color: var(--pink-line); }
.thumb img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: top; }
.thumb-d { display: flex; flex-direction: column; padding: 16px; }
.th-t { font-size: 15px; line-height: 20px; font-weight: 700; color: var(--ink-3); }
.th-r { display: flex; align-items: center; gap: 10px; margin-top: 16px; }
.th-r svg { flex: none; width: 18px; height: 18px; color: var(--pink); }
.th-r i { display: block; height: 6px; border-radius: 3px; background: #3A3A3E; }
.st { margin-top: 22px; font-size: 26px; line-height: 34px; font-weight: 700; color: var(--ink); }
.sd { margin-top: 8px; font-size: 21px; line-height: 30px; color: var(--ink-3); }
.tile-sm .tile-n { font-size: 54px; line-height: 58px; }
.bv.pk, .tile-n.pk, .roas-n.pk { color: var(--pink); }
</style>
</head>
<body>
<p class="hint">루비AI 중국 환자 마케팅 병원 제안서 2027 · 화면을 가로로 돌리면 한 장씩 크게 볼 수 있습니다.</p>
<main id="deck" aria-label="루비AI 중국 환자 마케팅 병원 제안서 2027">
<div class="frame" data-n="1">
<section id="cover">
<svg class="bg" width="1920" height="1080" viewBox="0 0 1920 1080"><defs><radialGradient id="glow-cover" cx="1635" cy="230" r="780" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#EC4899" stop-opacity="0.24"/><stop offset="0.45" stop-color="#EC4899" stop-opacity="0.09"/><stop offset="1" stop-color="#EC4899" stop-opacity="0"/></radialGradient></defs><rect width="1920" height="1080" fill="url(#glow-cover)"/></svg>
<svg class="cross" viewBox="0 0 280 280" fill="none" aria-hidden="true"><path d="M106 0H174a14 14 0 0 1 14 14V92H266a14 14 0 0 1 14 14V174a14 14 0 0 1-14 14H188V266a14 14 0 0 1-14 14H106a14 14 0 0 1-14-14V188H14a14 14 0 0 1-14-14V106a14 14 0 0 1 14-14H92V14a14 14 0 0 1 14-14Z" stroke="#7E2954" stroke-width="2.25"/></svg>
<img decoding="async" class="year" src="/china-marketing/year-2027.svg" alt="">
<img decoding="async" src="/china-marketing/logo-white.svg" alt="Luby" style="position:absolute;left:145px;top:104px;width:176px;height:56px;object-fit:contain">
<p class="chip" style="position:absolute;left:145px;top:622px">병원용</p>
<h1 class="hero hero-h">중국 환자 마케팅<br>병원 제안서</h1>
<div class="cover-line"></div>
<p class="cover-l">샤오홍슈 체험단부터 따중디엔핑 병원 페이지까지, 대행 없이 직접 실행합니다.</p>
<p class="cover-r">(주) 플랜더</p>
</section>
</div>
<div class="frame" data-n="2" hidden>
<section id="market">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국 환자 마케팅 제안서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">01 시장</p>
<h2 class="title">방한 중국인 환자, <span class="pk">2년 새 5.5배</span></h2>
</div>
<p class="lead">2025년 외국인 환자 201만 명,<br>국적별 1위는 중국입니다.</p>
</div>
<div class="cols">
<div class="card">
<p class="klabel">방한 중국인 환자 수</p>
<div class="chart">
<div class="bc">
<p class="bv">11.2만 명</p>
<div class="cbar" style="height:54px;background:#3A2330"></div>
</div>
<div class="bc">
<p class="chip">전년 대비 +133%</p>
<p class="bv">26.1만 명</p>
<div class="cbar" style="height:126px;background:#7E2954"></div>
</div>
<div class="bc">
<p class="chip">전년 대비 +137.5%</p>
<p class="bv pk">61.9만 명</p>
<div class="cbar" style="height:300px;background:#EC4899"></div>
</div>
</div>
<div class="chart-x"><p>2023년</p><p>2024년</p><p>2025년</p></div>
</div>
<div class="side" style="width:520px">
<div class="tile">
<p class="tile-n">201만 명</p>
<p class="tile-t">2025년 외국인 환자, 역대 최대</p>
<p class="tile-s">집계 이후 처음으로 200만 명 돌파</p>
</div>
<div class="tile tile-pk">
<p class="tile-n pk">61.9만 명</p>
<p class="tile-t">중국 국적 환자, 국적별 1위</p>
<p class="tile-s">전체의 30.8% · 전년 대비 137.5% 증가</p>
</div>
<div class="tile">
<p class="tile-n">62.9%</p>
<p class="tile-t">피부과 진료 비중</p>
<p class="tile-s">피부과 131.3만 명 · 성형외과 11.2%</p>
</div>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">출처: 보건복지부 외국인 환자 유치 실적 통계 (2023~2025년)</p>
<p class="pg">02</p>
</section>
</div>
<div class="frame" data-n="3" hidden>
<section id="demand">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국 환자 마케팅 제안서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">02 수요</p>
<h2 class="title">발견은 이미 <span class="pk">샤오홍슈</span>에서 시작됩니다</h2>
</div>
<p class="lead">샤오홍슈는 중국의 생활 검색 앱으로<br>자리 잡았습니다.</p>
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
<p class="chip">1년 반 만에 2배</p>
<p class="bv">6억 회</p>
<div class="cbar" style="height:188px;background:#7E2954"></div>
</div>
<div class="bc">
<p class="chip">월 이용자 4억 명</p>
<p class="bv pk">8억 회+</p>
<div class="cbar" style="height:250px;background:#EC4899"></div>
</div>
</div>
<div class="chart-x"><p>2023년 중반</p><p>2024년 4분기</p><p>2026년 5월</p></div>
</div>
<div class="side tile-sm" style="width:520px">
<div class="tile">
<p class="tile-n">70%</p>
<p class="tile-t">검색을 쓰는 월 이용자</p>
<p class="tile-s">샤오홍슈 이용자 10명 중 7명</p>
</div>
<div class="tile tile-pk">
<p class="tile-n pk">3명 중 1명</p>
<p class="tile-t">앱을 열자마자 검색</p>
<p class="tile-s">앱에서 하는 첫 행동이 검색</p>
</div>
<div class="tile">
<p class="tile-n">하루 6회</p>
<p class="tile-t">이용자 1인당 평균 검색</p>
<p class="tile-s">2024년 샤오홍슈 발표 기준</p>
</div>
</div>
</div>
<div class="total">
<div class="total-l">
<p class="tl">검색했을 때 병원 정보가 없으면</p>
<p class="tn">그 자리는 다른 병원의 정보가 채웁니다</p>
</div>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">출처: 샤오홍슈 2024 검색 트렌드 보고서 · 중국 현지 매체 보도 (하루 검색량은 추정치 포함)</p>
<p class="pg">03</p>
</section>
</div>
<div class="frame" data-n="4" hidden>
<section id="channels">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국 환자 마케팅 제안서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">03 채널</p>
<h2 class="title">중국 환자가 병원을 찾는 경로</h2>
</div>
<p class="lead">중국에서는 글로벌 SNS 사용이 제한되어,<br>자체 플랫폼에서 병원을 찾습니다.</p>
</div>
<div class="stack">
<div class="cols">
<div class="card">
<div style="display:flex;gap:24px;align-items:center">
<img decoding="async" class="logo" src="/china-marketing/logo-xiaohongshu.png" alt="샤오홍슈 로고">
<div style="display:flex;flex-direction:column;gap:6px">
<p class="small">한국의 인스타그램</p>
<h3 class="ct">샤오홍슈 <span class="dim" style="font-size:22px;font-weight:400;letter-spacing:0">小红书</span></h3>
</div>
</div>
<div class="hr" style="margin-top:26px"></div>
<h3 class="ct" style="margin-top:28px">검색으로<br><span class="pk">쌓이는 신뢰</span></h3>
<div class="list" style="margin-top:16px">
<p class="ck"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>검색으로 병원을 찾는 곳</p>
<p class="ck"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>방문 후기로 신뢰 형성</p>
<p class="ck"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>20~30대 여성 이용자 중심</p>
</div>
<p class="chip push">루비AI 운영 채널</p>
</div>
<div class="card">
<div style="display:flex;gap:24px;align-items:center">
<img decoding="async" class="logo" src="/china-marketing/logo-dianping.png" alt="따중디엔핑 로고">
<div style="display:flex;flex-direction:column;gap:6px">
<p class="small">한국의 카카오맵·네이버지도</p>
<h3 class="ct">따중디엔핑 <span class="dim" style="font-size:22px;font-weight:400;letter-spacing:0">大众点评</span></h3>
</div>
</div>
<div class="hr" style="margin-top:26px"></div>
<h3 class="ct" style="margin-top:28px">지도와 리뷰로<br><span class="pk">굳히는 예약</span></h3>
<div class="list" style="margin-top:16px">
<p class="ck"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>위치·진료시간·전화번호 확인</p>
<p class="ck"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>별점과 리뷰로 병원 비교</p>
<p class="ck"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>페이지에서 바로 예약</p>
</div>
<p class="chip push">루비AI 운영 채널</p>
</div>
<div class="card">
<div style="display:flex;gap:24px;align-items:center">
<img decoding="async" class="logo" src="/china-marketing/logo-wechat.png" alt="위챗 로고">
<div style="display:flex;flex-direction:column;gap:6px">
<p class="small">한국의 카카오톡</p>
<h3 class="ct">위챗 <span class="dim" style="font-size:22px;font-weight:400;letter-spacing:0">微信</span></h3>
</div>
</div>
<div class="hr" style="margin-top:26px"></div>
<h3 class="ct" style="margin-top:28px">메신저로<br><span class="pk">이어지는 상담</span></h3>
<div class="list" style="margin-top:16px">
<p class="ck"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>중국 사용자 대부분이 쓰는 메신저</p>
<p class="ck"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>상담과 예약 문의가 오가는 곳</p>
<p class="ck"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>병원이 직접 응대하는 채널</p>
</div>
<p class="chip-n push">상담·문의 채널</p>
</div>
</div>
<div class="total">
<div class="total-l">
<p class="tl">환자의 동선</p>
<p class="tn">샤오홍슈 = 검색·신뢰&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;따중디엔핑 = 지도·리뷰·예약&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;위챗 = 상담</p>
</div>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">(주) 플랜더</p>
<p class="pg">04</p>
</section>
</div>
<div class="frame" data-n="5" hidden>
<section id="model">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국 환자 마케팅 제안서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">04 방식</p>
<h2 class="title">소개받는 환자, <span class="pk">찾아오는 환자</span></h2>
</div>
<p class="lead">환자를 소개받는 방식과 병원 채널을 키우는 방식은<br>남는 것이 다릅니다.</p>
</div>
<div class="stack" style="gap:20px">
<div style="display:flex;gap:24px">
<div class="mode"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/></svg>
<div>
<div style="display:flex;align-items:center;gap:14px"><p class="mode-t">지출형 마케팅</p><p class="chip-n">수수료형 유치</p></div>
<p class="mode-d">환자가 유입될 때마다 수수료가 나갑니다</p>
</div>
</div>
<div class="mode mode-pk"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/></svg>
<div>
<div style="display:flex;align-items:center;gap:14px"><p class="mode-t">자산형 마케팅</p><p class="chip">루비AI 채널 운영</p></div>
<p class="mode-d">계정·후기·리뷰가 병원에 쌓입니다</p>
</div>
</div>
</div>
<div class="cmp">
<p class="ch">비교 항목</p><p class="ch-a">수수료형 유치</p><p class="ch-b">루비AI 병원 채널 운영</p>
<p>비용 구조</p><p>환자마다 진료비의 최대 30% 수수료 (의원급 상한)</p><p>상품별 고정 요금, 환자가 늘어도 그대로</p>
<p>채널 소유</p><p>환자 유입 경로가 유치 업체에 있음</p><p>병원 명의 공식계정과 따중디엔핑 페이지</p>
<p>브랜드 자산</p><p>계약이 끝나면 환자 유입도 함께 중단</p><p>후기·계정·리뷰가 검색에 계속 남음</p>
<p>가격 주도권</p><p>유치 조건에 따라 할인·가격 협상</p><p>병원이 가격과 프로모션을 직접 결정</p>
<p>소통</p><p>유치 업체를 거쳐 전달</p><p>전담 매니저가 병원과 직접 소통</p>
</div>
<p class="small">루비AI는 환자 소개·알선이 아닌, 병원 채널의 콘텐츠와 운영을 맡습니다.</p>
</div>
<div class="foot-line"></div>
<p class="foot">수수료율 상한: 의원 30% · 병원·종합병원 20% · 상급종합병원 15% (보건복지부 외국인환자 유치 수수료율 고시)</p>
<p class="pg">05</p>
</section>
</div>
<div class="frame" data-n="6" hidden>
<section id="principle">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국 환자 마케팅 제안서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">05 원칙</p>
<h2 class="title">의료 콘텐츠는 <span class="pk">더 엄격하게</span> 다룹니다</h2>
</div>
<p class="lead">병원 콘텐츠는 표현 하나로<br>게시물과 계정이 제한될 수 있습니다.</p>
</div>
<div class="stack">
<div class="cols">
<div class="card">
<p class="klabel" style="color:var(--muted)">한계</p>
<h3 class="ct" style="margin-top:12px">공식계정만 운영할 때의 한계</h3>
<div class="push">
<p class="ckrow"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>전후 사진·효과 보장 표현은 제재될 수 있음</p>
<p class="ckrow"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>의료 분야는 계정 인증과 심사 기준이 까다로움</p>
<p class="ckrow"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>계정이 정지되면 운영 전체가 멈춤</p>
<p class="ckrow"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>정보 전달 콘텐츠만으로는 신뢰를 얻기 어려움</p>
</div>
</div>
<div class="card card-pk">
<p class="klabel">루비AI</p>
<h3 class="ct" style="margin-top:12px">그래서 운영 구조로 풉니다</h3>
<div class="push">
<p class="ckrow"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>공식계정은 병원·의료진·시설 정보 중심으로</p>
<p class="ckrow"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>공식계정과 체험단 후기로 역할을 나눠 위험 분산</p>
<p class="ckrow"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>올리기 전에 병원과 표현을 함께 확인</p>
<p class="ckrow"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>계정 이슈는 중국 현지 직원이 바로 대응</p>
</div>
</div>
</div>
<div class="total">
<div class="total-l">
<p class="tl">원칙</p>
<p class="tn">의료광고 관련 법령과 플랫폼 정책 범위 안에서 진행합니다</p>
</div>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">(주) 플랜더</p>
<p class="pg">06</p>
</section>
</div>
<div class="frame" data-n="7" hidden>
<section id="flow">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국 환자 마케팅 제안서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">06 서비스</p>
<h2 class="title">병원 서비스 한눈에 보기</h2>
</div>
<p class="lead">샤오홍슈로 알리고,<br>따중디엔핑으로 예약을 굳힙니다.</p>
</div>
<div class="stack">
<div style="flex:1;display:flex">
<div class="card">
<p class="klabel">01</p>
<h3 class="ct" style="margin-top:15px">샤오홍슈 체험단</h3>
<div class="list" style="margin-top:26px">
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;인플루언서 10팀 이상 병원 방문</p>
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
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;병원 직접 방문 촬영</p>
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
<h3 class="ct" style="margin-top:15px">따중디엔핑 병원 입점</h3>
<div class="list" style="margin-top:26px">
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;병원 페이지 꾸미기</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;리뷰와 별점 관리</p>
<p class="li"><span class="dim">–</span>&nbsp;&nbsp;고객 예약 기능 지원</p>
</div>
<div class="hr push"></div>
<div class="bottom">
<p class="small">역할</p>
<p class="strong">예약하게 합니다</p>
</div>
</div>
</div>
<div class="total">
<div class="total-l">
<p class="tl">병원 맞춤 구성</p>
<p class="tn">진료 과목과 규모에 맞춰 조합합니다</p>
</div>
<p class="tn" style="color:var(--muted)">요금은 뒤에서 안내드립니다</p>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">(주) 플랜더</p>
<p class="pg">07</p>
</section>
</div>
<div class="frame" data-n="8" hidden>
<section id="xhs-review">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국 환자 마케팅 제안서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">06 서비스</p>
<h2 class="title">샤오홍슈 체험단</h2>
</div>
<p class="lead">인플루언서가 병원을 직접 방문해<br>사진과 영상을 올립니다.</p>
</div>
<div class="cols" style="gap:48px">
<div style="width:560px;display:flex;flex-direction:column">
<div class="fact">
<p class="strong">10팀 이상 방문</p>
<p class="body">팔로워 1천부터 10만까지로 구성합니다</p>
</div>
<div class="fact">
<p class="strong">사진과 영상 촬영</p>
<p class="body">병원에서 직접 촬영해 샤오홍슈에 올립니다</p>
</div>
<div class="fact">
<p class="strong">해시태그 검색 노출</p>
<p class="body">병원·진료 과목과 관련 높은 해시태그를 사용합니다</p>
</div>
<div class="fact">
<p class="strong">일정 실시간 공유</p>
<p class="body">방문 일정과 이슈를 담당자가 바로 공유합니다</p>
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
<p class="small push">루비AI가 실제로 진행한 샤오홍슈 체험단 콘텐츠 · 음식점과 매장 사례</p>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">(주) 플랜더</p>
<p class="pg">08</p>
</section>
</div>
<div class="frame" data-n="9" hidden>
<section id="xhs-official">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국 환자 마케팅 제안서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">06 서비스</p>
<h2 class="title">샤오홍슈 공식계정 관리</h2>
</div>
<p class="lead">등록부터 촬영·업로드·CS까지 맡습니다.</p>
</div>
<div class="stack">
<div class="cols">
<div class="card">
<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12 2 2 4-4"/></svg>
<h3 class="ct push">블루 V 등록</h3>
<p class="body" style="margin-top:12px">병원 명의의 블루 V 계정을<br>등록하고 관리합니다.</p>
</div>
<div class="card">
<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>
<h3 class="ct push">방문 촬영</h3>
<p class="body" style="margin-top:12px">담당자가 병원을 직접 방문해<br>시설과 진료 환경을 담습니다.</p>
</div>
<div class="card">
<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/></svg>
<h3 class="ct push">주 1~2회 업로드</h3>
<p class="body" style="margin-top:12px">주 1회부터 2회까지<br>콘텐츠를 올립니다.</p>
</div>
<div class="card">
<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>
<h3 class="ct push">CS 운영</h3>
<p class="body" style="margin-top:12px">계정으로 들어오는<br>중국 환자 문의에 응대합니다.</p>
</div>
</div>
<div class="total">
<div class="total-l">
<p class="tl">공식계정의 역할</p>
<p class="tn">체험단 콘텐츠를 본 환자가 공식계정에서 병원을 확인합니다</p>
</div>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">(주) 플랜더</p>
<p class="pg">09</p>
</section>
</div>
<div class="frame" data-n="10" hidden>
<section id="dianping">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국 환자 마케팅 제안서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">06 서비스</p>
<h2 class="title">따중디엔핑 병원 페이지</h2>
</div>
<p class="lead">지도와 리뷰로 병원을 찾는 환자가<br>예약까지 하도록 만듭니다.</p>
</div>
<div class="cols">
<div class="card">
<p class="klabel">따중디엔핑 고급형 · 병원</p>
<h3 class="ct" style="margin-top:12px">병원 페이지에 담는 것</h3>
<div class="push">
<div class="kv"><p class="body">병원 정보</p><p class="v">진료시간·주소·전화번호 등록</p></div>
<div class="kv"><p class="body">리뷰와 별점</p><p class="v">관리</p></div>
<div class="kv"><p class="body">페이지 꾸미기</p><p class="v">지원</p></div>
<div class="kv"><p class="body">고객 예약 기능</p><p class="v pk">지원</p></div>
<div class="kv"><p class="body">이용 기간</p><p class="v">1년</p></div>
</div>
</div>
<div class="card card-pk" style="flex:none;width:640px;flex-direction:row;justify-content:center;align-items:center;gap:36px">
<div style="display:flex;flex-direction:column;align-items:center;gap:16px">
<img decoding="async" class="shot" src="/china-marketing/dianping-before.jpg" alt="꾸미기 전 따중디엔핑 매장 페이지: 사진 한 장과 기본 정보만 있음" style="width:250px;height:480px">
<p class="chip-n" style="align-self:center">꾸미기 전</p>
</div>
<div style="display:flex;flex-direction:column;align-items:center;gap:16px">
<img decoding="async" class="shot" src="/china-marketing/dianping-after.jpg" alt="꾸민 뒤 따중디엔핑 매장 페이지: 홍보 영상과 쿠폰이 보임" style="width:244px;height:480px">
<p class="chip" style="align-self:center">꾸민 후</p>
</div>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">화면은 따중디엔핑 음식점 매장 페이지 예시이며, 전·후는 서로 다른 매장입니다.</p>
<p class="pg">10</p>
</section>
</div>
<div class="frame" data-n="11" hidden>
<section id="rank">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국 환자 마케팅 제안서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">07 실적</p>
<h2 class="title">따중디엔핑 카테고리 1등</h2>
</div>
<p class="lead">함께한 매장 5곳이 카테고리 1등을<br>유지하고 있습니다.</p>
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
<p class="pg">11</p>
</section>
</div>
<div class="frame" data-n="12" hidden>
<section id="team">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국 환자 마케팅 제안서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">08 일하는 방식</p>
<h2 class="title">운영팀과 인플루언서가 <span class="pk">직접 실행합니다</span></h2>
</div>
<p class="lead">번역·대행 업체를 거치지 않습니다.</p>
</div>
<div class="cols">
<div style="flex:none;width:780px;display:flex;flex-direction:column;gap:14px">
<p class="chip">루비AI 운영팀</p>
<div class="card" style="flex-direction:row;align-items:center;gap:28px;padding:0 37px">
<p class="numl">01</p>
<div>
<p class="tt">중국마케팅 전담 프로젝트 매니저</p>
<p class="td" style="margin-top:6px">해외 유학·대기업 출신 매니저가<br>병원과 직접 소통합니다.</p>
</div>
</div>
<div class="card" style="flex-direction:row;align-items:center;gap:28px;padding:0 37px">
<p class="numl">02</p>
<div>
<p class="tt">중국 현지 직원</p>
<p class="td" style="margin-top:6px">현지 직원을 직접 고용해,<br>대행을 거치지 않고 실행합니다.</p>
</div>
</div>
<div class="card" style="flex-direction:row;align-items:center;gap:28px;padding:0 37px">
<p class="numl">03</p>
<div>
<p class="tt">인하우스 디자인 팀</p>
<p class="td" style="margin-top:6px">진료 안내·배너·온라인 콘텐츠를<br>중국어로 직접 만듭니다.</p>
</div>
</div>
</div>
<div class="card">
<p class="chip">체험단 인플루언서</p>
<p class="tt" style="margin-top:16px">팔로워 1천부터 10만까지, 현지 MCN 제휴 리스트</p>
<div class="phones push" style="gap:14px">
<img decoding="async" class="phone" style="width:200px;height:392px" src="/china-marketing/xhs-content-1.jpg" alt="샤오홍슈 게시물: 제주에서 찍은 인생네컷 사진">
<img decoding="async" class="phone" style="width:200px;height:392px" src="/china-marketing/xhs-content-2.jpg" alt="샤오홍슈 게시물: 제주 거리에서 찍은 사진">
<img decoding="async" class="phone" style="width:200px;height:392px" src="/china-marketing/xhs-content-3.jpg" alt="샤오홍슈 게시물: 제주 공항 근처 풍경 사진">
<img decoding="async" class="phone" style="width:200px;height:392px" src="/china-marketing/xhs-content-4.jpg" alt="샤오홍슈 게시물: 제주 식당 음식 사진">
</div>
<p class="small" style="margin-top:18px">루비AI가 진행한 샤오홍슈 체험단 콘텐츠 · 음식점과 매장 사례</p>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">(주) 플랜더</p>
<p class="pg">12</p>
</section>
</div>
<div class="frame" data-n="13" hidden>
<section id="assets">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국 환자 마케팅 제안서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">09 자산</p>
<h2 class="title">계약이 끝나도 <span class="pk">병원에 남습니다</span></h2>
</div>
<p class="lead">쌓인 콘텐츠와 계정은<br>병원의 자산으로 남습니다.</p>
</div>
<div class="stack">
<div class="cols">
<div class="asset">
<p class="num88">01</p>
<h3 class="ct push">샤오홍슈 공식계정</h3>
<p class="body" style="margin-top:12px">병원 명의 블루 V 계정과<br>그동안 쌓인 게시물</p>
</div>
<div class="asset">
<p class="num88">02</p>
<h3 class="ct push">체험단 후기</h3>
<p class="body" style="margin-top:12px">인플루언서 계정에 남아<br>검색에 노출되는 방문 후기</p>
</div>
<div class="asset">
<p class="num88">03</p>
<h3 class="ct push">따중디엔핑 병원 페이지</h3>
<p class="body" style="margin-top:12px">병원 정보와 사진,<br>리뷰와 별점</p>
</div>
<div class="asset">
<p class="num88">04</p>
<h3 class="ct push">중국어 안내물</h3>
<p class="body" style="margin-top:12px">진료 안내와 배너 등<br>병원용 제작물</p>
</div>
</div>
<div class="total">
<div class="total-l">
<p class="tl">쌓이는 채널</p>
<p class="tn">광고비를 쓰는 동안만 보이는 노출이 아니라, 계속 남는 채널을 만듭니다</p>
</div>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">(주) 플랜더</p>
<p class="pg">13</p>
</section>
</div>
<div class="frame" data-n="14" hidden>
<section id="price">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국 환자 마케팅 제안서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">10 요금</p>
<h2 class="title">병원 상품 단가</h2>
</div>
<p class="lead">모든 상품가격은 부가세 별도</p>
</div>
<div class="rows">
<div class="r">
<div class="rn"><p class="strong">샤오홍슈 체험단</p><p class="chip">팔로워 1천 이상</p></div>
<p class="rd">체험단 10팀, 사진과 영상</p>
<div class="pr"><p class="num">1,000,000</p><p class="won">원</p></div>
</div>
<div class="r">
<div class="rn"><p class="strong">샤오홍슈 체험단</p><p class="chip">팔로워 1만 이상</p></div>
<p class="rd">체험단 10팀, 사진과 영상</p>
<div class="pr"><p class="num">3,000,000</p><p class="won">원</p></div>
</div>
<div class="r">
<div class="rn"><p class="strong">샤오홍슈 공식 계정</p><p class="chip-n">1년</p></div>
<p class="rd">공식계정(블루 V) 계정 등록</p>
<div class="pr"><p class="num">300,000</p><p class="won">원</p></div>
</div>
<div class="r">
<div class="rn"><p class="strong">샤오홍슈 공식계정 관리</p><p class="chip-n">1개월 기준</p></div>
<p class="rd">방문 촬영, 주 1회부터 2회까지 업로드, CS 운영</p>
<div class="pr"><p class="num">800,000</p><p class="won">원</p></div>
</div>
<div class="r">
<div class="rn"><p class="strong">따중디엔핑 고급형</p><p class="chip-n">병원 · 1년</p></div>
<p class="rd">병원 계정 등록, 페이지 꾸미기 지원, 고객 예약 기능 지원</p>
<div class="pr"><p class="num">2,500,000</p><p class="won">원</p></div>
</div>
<div class="hr"></div>
</div>
<div class="foot-line"></div>
<p class="foot">모든 상품가격은 부가세 별도 · 2027 단가표 기준 · 공식계정 관리는 1개월 기준</p>
<p class="pg">14</p>
</section>
</div>
<div class="frame" data-n="15" hidden>
<section id="roas">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국 환자 마케팅 제안서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">11 기대 효과</p>
<h2 class="title">6개월 860만 원, <span class="pk">환자 5명이면 회수</span></h2>
</div>
<p class="lead">병원의 실제 객단가와 전환율로<br>다시 계산해 드립니다.</p>
</div>
<div class="stack">
<div class="cols">
<div class="card" style="flex:none;width:620px;padding:30px 37px">
<p class="klabel">6개월 구성 비용</p>
<div style="margin-top:8px">
<div class="pl" style="height:82px"><div class="pl-l"><p class="pn" style="font-weight:700">샤오홍슈 체험단</p><p class="ps">팔로워 1천 이상 · 1회</p></div><p class="pp">1,000,000</p></div>
<div class="pl" style="height:82px"><div class="pl-l"><p class="pn" style="font-weight:700">샤오홍슈 공식 계정</p><p class="ps">블루 V 등록 · 1년</p></div><p class="pp">300,000</p></div>
<div class="pl" style="height:82px"><div class="pl-l"><p class="pn" style="font-weight:700">공식계정 관리</p><p class="ps">월 800,000 × 6개월</p></div><p class="pp">4,800,000</p></div>
<div class="pl" style="height:82px"><div class="pl-l"><p class="pn" style="font-weight:700">따중디엔핑 고급형</p><p class="ps">병원 · 1년</p></div><p class="pp">2,500,000</p></div>
</div>
<div class="push" style="display:flex;justify-content:space-between;align-items:center">
<p class="v">합계</p>
<p class="pp-xl" style="font-size:40px;line-height:48px">8,600,000 <span style="font-family:'Noto Sans KR',sans-serif;font-size:27px;font-weight:500">원</span></p>
</div>
</div>
<div class="card">
<p class="tl">회수 구간</p>
<p class="roas-l">ROAS</p>
<p class="roas-n">116%</p>
<div class="push">
<div class="kv2"><p>결제 환자</p><p>5명</p></div>
<div class="kv2"><p>필요 상담 문의</p><p>25건</p></div>
<div class="kv2"><p>예상 매출</p><p>1,000만 원</p></div>
</div>
</div>
<div class="card card-pk">
<p class="tl">월 2~3명</p>
<p class="roas-l">ROAS</p>
<p class="roas-n pk">349%</p>
<div class="push">
<div class="kv2"><p>결제 환자</p><p>15명</p></div>
<div class="kv2"><p>필요 상담 문의</p><p>75건</p></div>
<div class="kv2"><p>예상 매출</p><p>3,000만 원</p></div>
</div>
</div>
<div class="card">
<p class="tl">월 5명</p>
<p class="roas-l">ROAS</p>
<p class="roas-n">698%</p>
<div class="push">
<div class="kv2"><p>결제 환자</p><p>30명</p></div>
<div class="kv2"><p>필요 상담 문의</p><p>150건</p></div>
<div class="kv2"><p>예상 매출</p><p>6,000만 원</p></div>
</div>
</div>
</div>
<div class="total">
<div class="total-l">
<p class="tl">계산 기준</p>
<p class="tn">객단가 200만 원 · 상담 후 결제 전환율 20% 가정 · 6개월 누적</p>
</div>
<p class="tn" style="color:var(--muted)">실적을 보장하는 수치는 아닙니다</p>
</div>
</div>
<div class="foot-line"></div>
<p class="foot">금액은 부가세 별도 · 2027 단가표 기준 · 환자 수와 매출은 가정에 따른 계산 예시</p>
<p class="pg">15</p>
</section>
</div>
<div class="frame" data-n="16" hidden>
<section id="process">
<div class="strap-dot"></div>
<p class="strap"><b class="w">루비AI</b> 중국 환자 마케팅 제안서 2027</p>
<div class="head">
<div class="head-l">
<p class="kicker">12 진행 과정</p>
<h2 class="title">진단부터 결과 공유까지, <span class="pk">한 팀이 맡습니다</span></h2>
</div>
<p class="lead">병원 상황에 맞춰<br>순서와 범위를 조정합니다.</p>
</div>
<div class="stack">
<div class="steps">
<div class="step">
<p class="numl">01</p>
<div class="thumb thumb-d">
<p class="th-t">채널 진단</p>
<div class="th-r"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg><i style="width:110px"></i></div>
<div class="th-r"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg><i style="width:84px"></i></div>
<div class="th-r"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg><i style="width:118px"></i></div>
<div class="th-r"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg><i style="width:72px"></i></div>
</div>
<p class="st">현황 진단</p>
<p class="sd">병원 현황과<br>목표를 듣고<br>채널을 설계</p>
</div>
<div class="step">
<p class="numl">02</p>
<div class="thumb thumb-d" style="align-items:center;justify-content:center;gap:16px">
<div style="position:relative;width:88px;height:88px">
<img decoding="async" src="/china-marketing/logo-xiaohongshu.png" alt="샤오홍슈 로고" style="width:88px;height:88px;border-radius:20px">
<svg viewBox="0 0 24 24" aria-hidden="true" style="position:absolute;right:-10px;bottom:-10px;width:34px;height:34px"><circle cx="12" cy="12" r="11" fill="#3B82F6" stroke="#1E1E20" stroke-width="2"/><path d="m7.5 12.2 3 3 6-6.2" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
</div>
<p class="th-t" style="font-size:16px">공식계정 인증</p>
</div>
<p class="st">블루 V 인증</p>
<p class="sd">샤오홍슈<br>공식계정<br>등록 지원</p>
</div>
<div class="step">
<p class="numl">03</p>
<div class="thumb"><img decoding="async" src="/china-marketing/dianping-after.jpg" alt="따중디엔핑 매장 페이지 예시"></div>
<p class="st">페이지 입점</p>
<p class="sd">따중디엔핑<br>병원 페이지<br>등록·꾸미기</p>
</div>
<div class="step">
<p class="numl">04</p>
<div class="thumb"><img decoding="async" src="/china-marketing/xhs-content-1.jpg" alt="샤오홍슈 게시물 예시"></div>
<p class="st">현지화 콘텐츠</p>
<p class="sd">방문 촬영과<br>중국어 콘텐츠<br>제작</p>
</div>
<div class="step">
<p class="numl">05</p>
<div class="thumb"><img decoding="async" src="/china-marketing/xhs-review-2.jpg" alt="샤오홍슈 체험단 게시물 예시"></div>
<p class="st">체험단 진행</p>
<p class="sd">모집부터<br>업로드까지<br>관리</p>
</div>
<div class="step">
<p class="numl">06</p>
<div class="thumb"><img decoding="async" src="/china-marketing/rank-4.jpg" alt="따중디엔핑 리뷰 화면 예시"></div>
<p class="st">리뷰 관리</p>
<p class="sd">따중디엔핑<br>리뷰와 별점<br>관리</p>
</div>
<div class="step step-pk">
<p class="numl">07</p>
<div class="thumb thumb-d">
<p class="th-t">결과 리포트</p>
<div style="flex:1;display:flex;align-items:flex-end;gap:10px;margin-top:10px;padding-bottom:10px;border-bottom:2px solid #7E2954">
<i style="display:block;width:18px;height:28px;border-radius:4px 4px 0 0;background:#7E2954"></i>
<i style="display:block;width:18px;height:44px;border-radius:4px 4px 0 0;background:#7E2954"></i>
<i style="display:block;width:18px;height:60px;border-radius:4px 4px 0 0;background:#B63A78"></i>
<i style="display:block;width:18px;height:78px;border-radius:4px 4px 0 0;background:#B63A78"></i>
<i style="display:block;width:18px;height:98px;border-radius:4px 4px 0 0;background:#EC4899"></i>
</div>
<div class="th-r" style="margin-top:12px"><i style="width:120px;background:#5A2440"></i></div>
<div class="th-r" style="margin-top:8px"><i style="width:80px;background:#5A2440"></i></div>
</div>
<p class="st">결과 공유</p>
<p class="sd">진행 결과를<br>정리해<br>공유</p>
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
<p class="foot">화면은 루비AI가 진행한 음식점·매장 사례와 예시 그림입니다</p>
<p class="pg">16</p>
</section>
</div>
<div class="frame" data-n="17" hidden>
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
<span class="bar-title">루비AI 중국 환자 마케팅 병원 제안서 2027</span>
<button type="button" id="prev" aria-label="이전 슬라이드"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></button>
<span class="bar-count" id="count" aria-live="polite">01 / 17</span>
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
