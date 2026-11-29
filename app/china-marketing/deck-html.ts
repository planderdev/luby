// 루비AI 중국마케팅 서비스 소개서 2027 — 웹 덱(슬라이드 18장을 한 문서로 묶은 것).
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
<meta property="og:image" content="https://luby.im/china-marketing/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="675">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#050505">
<link rel="icon" href="/icon.png">
<style>
@font-face { font-family: Pretendard; src: url("/china-marketing/fonts/PretendardVariable.woff2") format("woff2-variations"); font-weight: 45 920; font-display: swap; }

/* ── 뷰어: 가로 화면은 한 장씩, 세로 화면은 이어서 ── */
* { margin: 0; }
html { --s: 0.5; background: #050505; }
body { font: 32px/1.2 Pretendard, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif; color: #fff; }
h1 { font-size: 96px; font-weight: 600; }
h2 { font-size: 64px; font-weight: 600; }
h3 { font-size: 44px; font-weight: 600; }
p, li, h1, h2, h3 { overflow-wrap: break-word; word-break: keep-all; }
.frame { position: relative; overflow: hidden; width: calc(1920px * var(--s)); height: calc(1080px * var(--s)); }
.frame[hidden] { display: none; }
.frame > section { width: 1920px; height: 1080px; overflow: hidden; box-sizing: border-box; position: relative; isolation: isolate; transform: scale(var(--s)); transform-origin: 0 0; }
.tel { color: inherit; text-decoration: none; }

html[data-mode="deck"], html[data-mode="deck"] body { height: 100%; overflow: hidden; }
html[data-mode="deck"] body { display: grid; grid-template-rows: minmax(0, 1fr) auto; }
html[data-mode="deck"] main { display: grid; place-items: center; min-height: 0; cursor: pointer; }
html[data-mode="scroll"] main { display: flex; flex-direction: column; gap: 6px; }
.hint { display: none; padding: 14px 16px; font-size: 13px; line-height: 1.5; color: #9E9EA8; }
html[data-mode="scroll"] .hint { display: block; }
html[data-mode="scroll"] .bar { display: none; }

.bar { display: flex; align-items: center; gap: 4px; height: 48px; padding: 0 12px; box-sizing: border-box; border-top: 1px solid #2A2A32; background: #050505; font-size: 14px; line-height: 1; color: #9E9EA8; }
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

/* ── 슬라이드: Luby IR 디자인 시스템 토큰 ── */
section {
  --slide: #FFFFFF;
  --inset: #F3F0F5;
  --surface: #FFFFFF;
  --ink: #151217;
  --ink-muted: #6B6472;
  --on-ink: #FFFFFF;
  --hairline: #EBE6EF;
  --pink: #E30080;
  --on-pink: #FFFFFF;
  --pink-text: #BC006F;
  --pink-soft: #FFE5F4;
  background: var(--slide);
  color: var(--ink);
  font-family: Pretendard, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif;
  padding: 112px 128px 160px;
  display: flex;
  flex-direction: column;
  gap: 64px;
}

section.dark {
  --slide: #050505;
  --inset: #111113;
  --surface: #111113;
  --ink: #FFFFFF;
  --ink-muted: #9E9EA8;
  --on-ink: #151217;
  --hairline: #2A2A32;
  --pink-text: #FF8ED5;
  --pink-soft: #4A001F;
}

/* 머리: 아이브로 + 주장 문장 제목 */
.head { display: flex; flex-direction: column; gap: 16px; }
.eyebrow { font-size: 24px; line-height: 1; font-weight: 800; letter-spacing: 2px; color: var(--pink-text); }
.dot { color: var(--pink); }
.title { font-size: 48px; line-height: 1.25; font-weight: 700; letter-spacing: -1px; color: var(--ink); }
.display { font-size: 112px; line-height: 1.12; font-weight: 800; letter-spacing: -3px; color: var(--ink); }

/* 글자 단계 */
.h3 { font-size: 36px; line-height: 1.3; font-weight: 700; letter-spacing: -0.4px; color: var(--ink); }
.body { font-size: 28px; line-height: 1.55; color: var(--ink); }
.lead { font-size: 28px; line-height: 1.55; color: var(--ink-muted); }
.label { font-size: 24px; line-height: 1.35; font-weight: 600; color: var(--ink-muted); }
.note { font-size: 24px; line-height: 1.5; color: var(--ink-muted); }
.figure { font-size: 72px; line-height: 1.05; font-weight: 800; letter-spacing: -1.5px; color: var(--ink); font-variant-numeric: tabular-nums; }
.price { font-size: 48px; line-height: 1.2; font-weight: 800; letter-spacing: -1px; color: var(--ink); font-variant-numeric: tabular-nums; }
.step { font-size: 48px; line-height: 1.2; font-weight: 800; letter-spacing: -1px; color: var(--pink); font-variant-numeric: tabular-nums; }
.pk { color: var(--pink); }
.pkt { color: var(--pink-text); }
.white { color: #FFFFFF; }
.mut { color: var(--ink-muted); }

/* 배치 */
.row { display: flex; gap: 32px; }
.stack { display: flex; flex-direction: column; gap: 32px; }
.grid2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 32px; }
.grid4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 32px; }
.grid5 { display: grid; grid-template-columns: repeat(5, 1fr); gap: 32px; }
.grow { flex: 1; }
.push { margin-top: auto; }

/* 면: 회색은 들어간 것, 옅은 핑크는 루비AI 쪽, 핑크는 루비AI의 답 하나 */
.tile { flex: 1; display: flex; flex-direction: column; gap: 12px; background: var(--inset); border-radius: 24px; padding: 40px 40px 36px; }
.soft { background: var(--pink-soft); }
.hot { background: var(--pink); }
.panel { display: flex; flex-direction: column; gap: 20px; background: var(--inset); border-radius: 24px; padding: 32px; }
.card { display: flex; background: var(--surface); border: 2px solid var(--hairline); border-radius: 24px; padding: 40px; box-shadow: 0 1px 2px rgba(21, 18, 23, 0.04), 0 10px 28px -16px rgba(21, 18, 23, 0.12); }
.cmp { flex: 1; display: flex; gap: 40px; align-items: center; padding: 40px 48px; background: var(--inset); border-radius: 40px; }
.ico { align-self: flex-start; width: 48px; height: 48px; color: var(--pink-text); }
.shot { border-radius: 16px; object-fit: contain; }
.logo { width: 96px; height: 96px; border-radius: 22px; object-fit: cover; }

/* 칩 */
.chip { align-self: flex-start; padding: 10px 24px; border-radius: 999px; font-size: 24px; line-height: 32px; font-weight: 600; background: var(--ink); color: var(--on-ink); }
.chip-soft { align-self: flex-start; padding: 10px 24px; border-radius: 999px; font-size: 24px; line-height: 32px; font-weight: 600; background: var(--surface); color: var(--pink-text); }
.chip-line { align-self: flex-start; padding: 8px 22px; border-radius: 999px; font-size: 24px; line-height: 32px; font-weight: 600; border: 2px solid var(--hairline); color: var(--ink); }

/* 줄 목록(비교 행) */
.line { font-size: 28px; line-height: 1.5; padding: 22px 0; border-top: 3px solid var(--slide); color: var(--ink); }
.rule { font-size: 28px; line-height: 1.5; padding: 22px 0; border-top: 2px solid var(--hairline); color: var(--ink); }
.items { font-size: 24px; line-height: 1.5; color: var(--ink-muted); padding-left: 28px; }

/* 요금표 */
.ptable { display: flex; flex-direction: column; }
.phead { display: grid; grid-template-columns: 400px 330px 1fr 230px; gap: 0 32px; align-items: center; padding: 20px 24px; background: var(--ink); border-radius: 16px; }
.pth { font-size: 24px; line-height: 1.4; font-weight: 700; color: var(--on-ink); }
.prow { display: grid; grid-template-columns: 400px 330px 1fr 230px; gap: 0 32px; align-items: center; padding: 18px 24px; border-bottom: 2px solid var(--hairline); }
.pname { font-size: 28px; line-height: 1.4; font-weight: 700; color: var(--ink); }
.pcond { font-size: 24px; line-height: 1.4; font-weight: 600; color: var(--ink); }
.pdesc { font-size: 24px; line-height: 1.4; color: var(--ink-muted); }
.pprice { font-size: 36px; line-height: 1.3; font-weight: 800; letter-spacing: -0.5px; text-align: right; color: var(--ink); font-variant-numeric: tabular-nums; }
.right { text-align: right; }

/* 결론 줄 */
.takeaway { padding-top: 24px; border-top: 3px solid var(--ink); font-size: 36px; line-height: 1.35; font-weight: 700; color: var(--ink); }

/* 푸터 줄: 출처와 쪽번호만 */
.foot-src { position: absolute; left: 128px; bottom: 64px; width: 1400px; font-size: 24px; line-height: 1.4; color: var(--ink-muted); }
.foot-pg { position: absolute; right: 128px; bottom: 64px; width: 96px; text-align: right; font-size: 24px; line-height: 1.4; font-weight: 600; color: var(--ink-muted); }

/* 표지·클로징 */
.cover-glow { position: absolute; left: 1140px; top: 40px; width: 760px; height: 760px; border-radius: 380px; background: radial-gradient(circle, rgba(255, 42, 167, 0.32), rgba(255, 42, 167, 0)); }
.cover-eyebrow { position: absolute; left: 128px; top: 112px; width: 700px; font-size: 24px; line-height: 1.5; font-weight: 800; letter-spacing: 2px; color: #FFFFFF; }
.cover-sub { position: absolute; left: 128px; top: 810px; width: 980px; font-size: 28px; line-height: 1.55; color: #9E9EA8; }
.cover-meta { position: absolute; right: 128px; bottom: 64px; width: 700px; text-align: right; font-size: 24px; line-height: 1.6; color: #9E9EA8; }
</style>
</head>
<body>
<p class="hint">루비AI 중국마케팅 서비스 소개서 2027 · 화면을 가로로 돌리면 한 장씩 크게 볼 수 있습니다.</p>
<main id="deck" aria-label="루비AI 중국마케팅 서비스 소개서 2027">
<div class="frame" data-n="1">
<section id="cover" class="dark">
<div class="cover-glow"></div>
<img decoding="async" src="/china-marketing/world-dots-dark.png" alt="" style="position:absolute;left:-922px;top:10px;width:2600px;height:1326px;object-fit:contain">
<img decoding="async" src="/china-marketing/pin.svg" alt="중국" style="position:absolute;left:1430px;top:329px;width:60px;height:68px;object-fit:contain">
<img decoding="async" src="/china-marketing/pin.svg" alt="한국" style="position:absolute;left:1518px;top:325px;width:84px;height:95px;object-fit:contain">
<img decoding="async" src="/china-marketing/pin.svg" alt="중국" style="position:absolute;left:1480px;top:414px;width:60px;height:68px;object-fit:contain">
<p class="cover-eyebrow">SERVICE GUIDE<br>2027</p>
<img decoding="async" src="/china-marketing/logo-white.svg" alt="Luby" style="position:absolute;left:128px;top:404px;width:236px;height:75px;object-fit:contain">
<h1 class="display" style="position:absolute;left:128px;top:519px;width:1300px">중국 손님이 찾아오는<br><span class="pk">매장을 만듭니다</span></h1>
<p class="cover-sub">샤오홍슈 체험단부터 따중디엔핑 매장 운영까지, 루비AI 중국마케팅이 대행 없이 직접 실행합니다.</p>
<p class="cover-meta"><b class="white">주식회사 플랜더</b><br>luby.im · www.plander.io</p>
</section>
</div>
<div class="frame" data-n="2" hidden>
<section id="direct" class="dark" style="justify-content:center;gap:48px">
<p class="eyebrow"><span class="dot">●</span> WHO WE ARE</p>
<h1 class="display">대행·대대행 없이<br><span class="pk">직접 실행합니다</span></h1>
<p class="lead" style="width:1200px">제주에 있는 IT·디자인·마케팅 에이전시 (주)플랜더가 한국 직원과 중국 현지 직원을 직접 고용해 운영하는 중국마케팅 실행사입니다.</p>
<div class="row" style="gap:12px">
<p class="chip-line">제주 본사</p>
<p class="chip-line">중국 현지 직원 직접 고용</p>
<p class="chip-line">IT·디자인·마케팅 한 팀</p>
</div>
<p class="foot-pg">02</p>
</section>
</div>
<div class="frame" data-n="3" hidden>
<section id="worries">
<div class="head">
<p class="eyebrow"><span class="dot">●</span> WHY NOW</p>
<h2 class="title">이런 고민이 있다면 <span class="pk">중국마케팅을 시작할 때</span>입니다</h2>
</div>
<div class="grid2 grow">
<div class="tile">
<p class="label pkt">실행 인력</p>
<h3 class="h3">전문가를 고용하긴 어렵고, 중국마케팅은 해보고 싶어요</h3>
</div>
<div class="tile">
<p class="label pkt">인플루언서</p>
<h3 class="h3">우리 브랜드와 맞는 인플루언서를 매칭하고 싶어요</h3>
</div>
<div class="tile">
<p class="label pkt">매장 방문</p>
<h3 class="h3">중국 관광객이 우리 매장에 방문하면 좋겠어요</h3>
</div>
<div class="tile">
<p class="label pkt">시장 이해</p>
<h3 class="h3">중화권 시장에 대한 이해가 전혀 없어요</h3>
</div>
</div>
<p class="takeaway">인력·인플루언서·현지 채널을 <span class="pk">루비AI가 한 번에 맡습니다</span></p>
<p class="foot-pg">03</p>
</section>
</div>
<div class="frame" data-n="4" hidden>
<section id="platforms" style="gap:48px">
<div class="head">
<p class="eyebrow"><span class="dot">●</span> CHANNEL</p>
<h2 class="title">중국 손님은 <span class="pk">중국 플랫폼</span>에서 매장을 찾습니다</h2>
</div>
<p class="lead">중국에서는 인스타그램·페이스북 같은 글로벌 SNS 사용이 제한되어, 자체 플랫폼의 영향력이 큽니다.</p>
<div class="row grow">
<div class="tile">
<div class="row" style="gap:24px;align-items:center">
<img decoding="async" class="logo" src="/china-marketing/logo-wechat.png" alt="위챗 로고">
<div style="display:flex;flex-direction:column;gap:4px">
<h3 class="h3">위챗 <span class="mut">微信</span></h3>
<p class="label">한국의 카카오톡</p>
</div>
</div>
<p class="body" style="margin-top:12px">중국 스마트폰 사용자 대부분이 쓰는 메신저입니다.</p>
</div>
<div class="tile soft">
<div class="row" style="gap:24px;align-items:center">
<img decoding="async" class="logo" src="/china-marketing/logo-xiaohongshu.png" alt="샤오홍슈 로고">
<div style="display:flex;flex-direction:column;gap:4px">
<h3 class="h3">샤오홍슈 <span class="mut">小红书</span></h3>
<p class="label">한국의 인스타그램</p>
</div>
</div>
<p class="body" style="margin-top:12px">젊은 층이 일상과 여행을 기록하고, 유행이 시작되는 SNS입니다.</p>
<p class="chip-soft push">루비AI 운영 채널</p>
</div>
<div class="tile soft">
<div class="row" style="gap:24px;align-items:center">
<img decoding="async" class="logo" src="/china-marketing/logo-dianping.png" alt="따중디엔핑 로고">
<div style="display:flex;flex-direction:column;gap:4px">
<h3 class="h3">따중디엔핑 <span class="mut">大众点评</span></h3>
<p class="label">한국의 카카오맵·네이버지도</p>
</div>
</div>
<p class="body" style="margin-top:12px">구글맵을 쓰기 어려운 중국 손님이 매장과 리뷰를 찾는 지도·리뷰 앱입니다.</p>
<p class="chip-soft push">루비AI 운영 채널</p>
</div>
</div>
<p class="foot-pg">04</p>
</section>
</div>
<div class="frame" data-n="5" hidden>
<section id="flow">
<div class="head">
<p class="eyebrow"><span class="dot">●</span> SERVICE</p>
<h2 class="title">샤오홍슈로 알리고, <span class="pk">따중디엔핑으로 방문을 굳힙니다</span></h2>
</div>
<div class="row grow">
<div class="tile">
<p class="step">01</p>
<h3 class="h3 push">알립니다</h3>
<p class="label pkt">샤오홍슈 체험단</p>
<p class="body">인플루언서 10팀 이상이 매장을 방문해 사진과 영상을 올립니다.</p>
</div>
<div class="tile">
<p class="step">02</p>
<h3 class="h3 push">믿게 합니다</h3>
<p class="label pkt">샤오홍슈 공식계정 관리</p>
<p class="body">공식계정(블루 V)을 등록하고 주 1~2회 콘텐츠를 올립니다.</p>
</div>
<div class="tile">
<p class="step">03</p>
<h3 class="h3 push">방문하게 합니다</h3>
<p class="label pkt">따중디엔핑 매장 개통과 활성화</p>
<p class="body">매장 페이지를 꾸미고 쿠폰·리뷰·노출 순위를 관리합니다.</p>
</div>
</div>
<p class="takeaway">이 세 가지를 한 번에 묶은 상품이 <span class="pk">올인원 서비스</span>입니다</p>
<p class="foot-pg">05</p>
</section>
</div>
<div class="frame" data-n="6" hidden>
<section id="xhs-review">
<div class="head">
<p class="eyebrow"><span class="dot">●</span> XIAOHONGSHU · 체험단</p>
<h2 class="title">인플루언서 10팀 이상이 <span class="pk">매장을 직접 방문해</span> 올립니다</h2>
</div>
<div class="row" style="gap:48px;align-items:flex-start">
<div style="width:560px;display:flex;flex-direction:column">
<p class="rule" style="border-top:none;padding-top:0"><b>팔로워 1천부터 10만까지</b>의 인플루언서로 구성합니다</p>
<p class="rule"><b>사진과 영상</b>을 함께 촬영해 올립니다</p>
<p class="rule">매장·제품과 관련 높은 <b>해시태그</b>로 검색 노출을 늘립니다</p>
<p class="rule">올인원 구성에는 <b>따중디엔핑 리뷰</b>까지 포함합니다</p>
</div>
<div class="card grow" style="flex-direction:column;gap:20px;padding:32px">
<img decoding="async" class="shot" src="/china-marketing/xhs-review.jpg" alt="샤오홍슈에 올라간 매장 방문 체험단 게시물 네 건" style="width:988px;height:399px">
<p class="note">실제로 진행한 샤오홍슈 체험단 콘텐츠</p>
</div>
</div>
<p class="foot-pg">06</p>
</section>
</div>
<div class="frame" data-n="7" hidden>
<section id="xhs-tour">
<div class="head">
<p class="eyebrow"><span class="dot">●</span> XIAOHONGSHU · 팸투어·왕홍투어</p>
<h2 class="title">더 큰 확산이 필요하면 <span class="pk">팸투어와 왕홍투어</span>로 넓힙니다</h2>
</div>
<div class="row" style="gap:48px;align-items:flex-start">
<div class="stack" style="width:608px">
<div class="tile" style="padding:32px;gap:8px">
<h3 class="h3">팸투어(4인)</h3>
<p class="label pkt">팔로워 1만 이상</p>
<p class="body">체험단 1팀이 브이로그 방식으로 촬영해 4개 계정에 올립니다. 업체마다 20~30초 분량입니다.</p>
</div>
<div class="tile" style="padding:32px;gap:8px">
<h3 class="h3">왕홍투어</h3>
<p class="label pkt">팔로워 20만 이상</p>
<p class="body">왕홍 1팀이 단독으로 촬영합니다. 브이로그 방식 촬영도 선택할 수 있습니다.</p>
</div>
</div>
<div class="card grow" style="flex-direction:column;gap:20px;padding:32px">
<img decoding="async" class="shot" src="/china-marketing/xhs-content.jpg" alt="중국 인플루언서가 샤오홍슈에 올린 제주 방문 게시물 네 건" style="width:940px;height:393px">
<p class="note">샤오홍슈에 올라간 실제 콘텐츠</p>
</div>
</div>
<p class="foot-pg">07</p>
</section>
</div>
<div class="frame" data-n="8" hidden>
<section id="xhs-official">
<div class="head">
<p class="eyebrow"><span class="dot">●</span> XIAOHONGSHU · 공식계정 관리</p>
<h2 class="title">공식계정은 <span class="pk">등록부터 촬영·업로드·CS까지</span> 맡습니다</h2>
</div>
<div class="grid4 grow">
<div class="tile">
<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12 2 2 4-4"/></svg>
<h3 class="h3 push">블루 V 등록</h3>
<p class="body">샤오홍슈 공식계정(블루 V)을 등록하고 계정을 관리합니다.</p>
</div>
<div class="tile">
<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>
<h3 class="h3 push">방문 촬영</h3>
<p class="body">담당자가 매장을 직접 방문해 촬영합니다.</p>
</div>
<div class="tile">
<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/></svg>
<h3 class="h3 push">주 1~2회 업로드</h3>
<p class="body">주 1회부터 2회까지 콘텐츠를 올립니다.</p>
</div>
<div class="tile">
<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>
<h3 class="h3 push">CS 운영</h3>
<p class="body">계정으로 들어오는 중국 손님 문의에 응대합니다.</p>
</div>
</div>
<p class="takeaway">체험단 콘텐츠를 본 손님이 <span class="pk">공식계정에서 매장을 확인합니다</span></p>
<p class="foot-pg">08</p>
</section>
</div>
<div class="frame" data-n="9" hidden>
<section id="dianping">
<div class="head">
<p class="eyebrow"><span class="dot">●</span> DIANPING · 매장 개통과 활성화</p>
<h2 class="title">따중디엔핑 매장을 <span class="pk">‘인기 매장’으로 보이게</span> 만듭니다</h2>
</div>
<div class="row">
<div class="cmp">
<img decoding="async" class="shot" src="/china-marketing/dianping-before.jpg" alt="꾸미기 전 따중디엔핑 매장 페이지: 사진 한 장과 기본 정보만 있음" style="width:271px;height:520px">
<div class="grow" style="display:flex;flex-direction:column">
<h3 class="h3" style="padding-bottom:16px">매장 꾸미기 전</h3>
<p class="line">홍보 영상 <b>없음</b></p>
<p class="line">쿠폰 기능 <b>없음</b></p>
<p class="line">상단 노출 <b>안 됨</b></p>
<p class="line"><b>비인기 매장</b>으로 인식</p>
</div>
</div>
<div class="cmp soft">
<img decoding="async" class="shot" src="/china-marketing/dianping-after.jpg" alt="꾸민 뒤 따중디엔핑 매장 페이지: 홍보 영상과 단체구매 쿠폰이 보임" style="width:264px;height:520px">
<div class="grow" style="display:flex;flex-direction:column">
<h3 class="h3 pkt" style="padding-bottom:16px">매장 꾸미기 후</h3>
<p class="line">홍보 영상 <b>등록</b></p>
<p class="line">쿠폰(단체구매) <b>판매</b></p>
<p class="line">상단 노출 <b>가능</b></p>
<p class="line"><b>인기 매장</b>으로 인식</p>
</div>
</div>
</div>
<p class="foot-src">화면은 따중디엔핑 매장 페이지 예시이며, 전·후는 서로 다른 매장입니다.</p>
<p class="foot-pg">09</p>
</section>
</div>
<div class="frame" data-n="10" hidden>
<section id="rank">
<div class="head">
<p class="eyebrow"><span class="dot">●</span> RESULT</p>
<h2 class="title">함께한 매장 5곳이 따중디엔핑 <span class="pk">카테고리 1등</span>을 유지하고 있습니다</h2>
</div>
<div class="grid5">
<div class="tile" style="padding:24px;gap:4px">
<img decoding="async" class="shot" src="/china-marketing/rank-1.jpg" alt="소곰 제주공항점 따중디엔핑 매장 페이지" style="align-self:center;width:206px;height:410px;margin-bottom:12px">
<p class="label" style="color:#151217">소곰(제주공항점)</p>
<p class="label pkt">공항맛집 1등</p>
</div>
<div class="tile" style="padding:24px;gap:4px">
<img decoding="async" class="shot" src="/china-marketing/rank-2.jpg" alt="육가대표 따중디엔핑 매장 페이지" style="align-self:center;width:206px;height:410px;margin-bottom:12px">
<p class="label" style="color:#151217">육가대표</p>
<p class="label pkt">한우고깃집 1등</p>
</div>
<div class="tile" style="padding:24px;gap:4px">
<img decoding="async" class="shot" src="/china-marketing/rank-3.jpg" alt="수일통닭 남녕점 따중디엔핑 매장 페이지" style="align-self:center;width:206px;height:410px;margin-bottom:12px">
<p class="label" style="color:#151217">수일통닭 남녕점</p>
<p class="label pkt">치킨맛집 1등</p>
</div>
<div class="tile" style="padding:24px;gap:4px">
<img decoding="async" class="shot" src="/china-marketing/rank-4.jpg" alt="황금장어 황금한우 따중디엔핑 매장 페이지" style="align-self:center;width:206px;height:410px;margin-bottom:12px">
<p class="label" style="color:#151217">황금장어 황금한우</p>
<p class="label pkt">장어맛집 1등</p>
</div>
<div class="tile" style="padding:24px;gap:4px">
<img decoding="async" class="shot" src="/china-marketing/rank-5.jpg" alt="성산을본갈치 따중디엔핑 매장 페이지" style="align-self:center;width:206px;height:410px;margin-bottom:12px">
<p class="label" style="color:#151217">성산을본갈치</p>
<p class="label pkt">갈치맛집 1등</p>
</div>
</div>
<p class="foot-src">(주)플랜더 운영 실적 · 따중디엔핑 음식점 카테고리 기준</p>
<p class="foot-pg">10</p>
</section>
</div>
<div class="frame" data-n="11" hidden>
<section id="team">
<div class="head">
<p class="eyebrow"><span class="dot">●</span> WHY LUBY AI</p>
<h2 class="title">번역·대행 업체를 거치지 않고 <span class="pk">직접 소통하고 직접 만듭니다</span></h2>
</div>
<div class="grid2">
<div class="tile">
<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/></svg>
<h3 class="h3">중국마케팅 전담 매니저</h3>
<p class="body">해외 유학·대기업 출신 매니저가 중국 현지와 직접 소통합니다.</p>
</div>
<div class="tile">
<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>
<h3 class="h3">중국 현지 MCN 제휴</h3>
<p class="body">현지 MCN과 제휴해, 효과가 확인된 인플루언서 리스트로 진행합니다.</p>
</div>
<div class="tile">
<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
<h3 class="h3">실시간 일정 공유</h3>
<p class="body">체험단 방문 일정을 실시간으로 공유하고, 이슈는 바로 보고합니다.</p>
</div>
<div class="tile">
<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
<h3 class="h3">중국인 전용 홍보물 제작</h3>
<p class="body">자체 브랜드디자인 팀이 메뉴판·이벤트 배너·온라인 콘텐츠를 만듭니다.</p>
</div>
</div>
<p class="foot-pg">11</p>
</section>
</div>
<div class="frame" data-n="12" hidden>
<section id="clients">
<div class="head">
<p class="eyebrow"><span class="dot">●</span> CLIENTS</p>
<h2 class="title">식당부터 브랜드 매장까지 <span class="pk">함께하고 있습니다</span></h2>
</div>
<div class="card" style="justify-content:center;align-items:center;padding:36px">
<img decoding="async" src="/china-marketing/clients.jpg" alt="고객사 로고 여덟 곳: 스노우피크, 소곰, 장미족발, 논다, 미쓰족발, 황금장어, 포토이즘, 금돈상회" style="width:1200px;height:511px;object-fit:contain">
</div>
<p class="foot-src">로고는 각 고객사의 자산입니다.</p>
<p class="foot-pg">12</p>
</section>
</div>
<div class="frame" data-n="13" hidden>
<section id="price" class="dark" style="justify-content:center;gap:48px">
<p class="eyebrow"><span class="dot">●</span> PRICING 2027</p>
<h1 class="display">2027<br><span class="pk">요금 안내</span></h1>
<p class="lead" style="width:1200px">올인원 서비스, 샤오홍슈 상품, 따중디엔핑 매장 입점 순서로 안내합니다. 모든 상품가격은 부가세 별도입니다.</p>
<p class="foot-pg">13</p>
</section>
</div>
<div class="frame" data-n="14" hidden>
<section id="price-allinone">
<div class="head">
<p class="eyebrow"><span class="dot">●</span> PRICING · 올인원 서비스</p>
<h2 class="title">올인원 서비스는 세 가지를 묶어 <span class="pk">340만 원</span>입니다</h2>
</div>
<div class="grid4 grow">
<div class="tile" style="padding:36px 32px;gap:8px">
<p class="label pkt">구성 1</p>
<h3 class="h3" style="min-height:94px">샤오홍슈 체험단</h3>
<ul class="items" style="margin-bottom:24px">
<li>체험단 10팀 이상</li>
<li>영상과 사진 촬영</li>
<li>팔로워 1천부터 10만까지</li>
<li>따중디엔핑 리뷰 포함</li>
</ul>
<p class="price push">200만 원</p>
</div>
<div class="tile" style="padding:36px 32px;gap:8px">
<p class="label pkt">구성 2</p>
<h3 class="h3" style="min-height:94px">샤오홍슈 공식계정 관리</h3>
<ul class="items" style="margin-bottom:24px">
<li>공식계정(블루 V) 등록과 계정 관리</li>
<li>매장 직접 방문 촬영</li>
<li>주 1회부터 2회까지 업로드</li>
<li>CS 운영</li>
<li>1개월 운영 기준</li>
</ul>
<p class="price push">80만 원</p>
</div>
<div class="tile" style="padding:36px 32px;gap:8px">
<p class="label pkt">구성 3</p>
<h3 class="h3" style="min-height:94px">따중디엔핑 매장 개통과 활성화</h3>
<ul class="items" style="margin-bottom:24px">
<li>따중디엔핑 고급형 1년</li>
<li>매장 꾸미기</li>
<li>쿠폰(단체구매)</li>
<li>리뷰와 가게 노출 순위 관리</li>
</ul>
<p class="price push">60만 원</p>
</div>
<div class="tile hot" style="padding:36px 32px;gap:8px">
<p class="label white">올인원 서비스 합계</p>
<h3 class="h3 white" style="min-height:94px">구성 1 + 구성 2 + 구성 3</h3>
<p class="note white" style="margin-bottom:24px">세 가지 구성을 더한 1회 요금입니다.</p>
<p class="figure white push">340만 원</p>
</div>
</div>
<p class="foot-src">모든 상품가격은 부가세 별도 · 올인원 서비스는 1회 요금 · 공식계정 관리는 1개월 기준</p>
<p class="foot-pg">14</p>
</section>
</div>
<div class="frame" data-n="15" hidden>
<section id="price-xhs" style="gap:48px">
<div class="head">
<p class="eyebrow"><span class="dot">●</span> PRICING · 샤오홍슈</p>
<h2 class="title">샤오홍슈 상품은 <span class="pk">팔로워 규모와 방식</span>에 따라 고릅니다</h2>
</div>
<div class="ptable">
<div class="phead">
<p class="pth">상품</p>
<p class="pth">조건</p>
<p class="pth">구성</p>
<p class="pth right">가격</p>
</div>
<div class="prow">
<p class="pname">샤오홍슈 체험단</p>
<p class="pcond">팔로워 1천 이상</p>
<p class="pdesc">체험단 10팀, 사진과 영상</p>
<p class="pprice">100만 원</p>
</div>
<div class="prow">
<p class="pname">샤오홍슈 체험단</p>
<p class="pcond">팔로워 1만 이상</p>
<p class="pdesc">체험단 10팀, 사진과 영상</p>
<p class="pprice">300만 원</p>
</div>
<div class="prow">
<p class="pname">샤오홍슈 팸투어(4인)</p>
<p class="pcond">팔로워 1만 이상</p>
<p class="pdesc">체험단 1팀, 브이로그 방식 촬영, 4개 계정에 업로드. 업체마다 20~30초 촬영</p>
<p class="pprice">250만 원</p>
</div>
<div class="prow">
<p class="pname">샤오홍슈 왕홍투어</p>
<p class="pcond">팔로워 20만 이상</p>
<p class="pdesc">왕홍 1팀, 단독 촬영. 브이로그 방식 촬영 선택 가능</p>
<p class="pprice">가격 협의</p>
</div>
<div class="prow">
<p class="pname">샤오홍슈 공식 계정</p>
<p class="pcond">1년</p>
<p class="pdesc">공식계정(블루 V) 계정 등록</p>
<p class="pprice">30만 원</p>
</div>
</div>
<p class="foot-src">모든 상품가격은 부가세 별도</p>
<p class="foot-pg">15</p>
</section>
</div>
<div class="frame" data-n="16" hidden>
<section id="price-dianping" style="gap:48px">
<div class="head">
<p class="eyebrow"><span class="dot">●</span> PRICING · 따중디엔핑</p>
<h2 class="title">따중디엔핑 매장 입점은 <span class="pk">기본형과 고급형</span>으로 나뉩니다</h2>
</div>
<div class="ptable">
<div class="phead">
<p class="pth">상품</p>
<p class="pth">업종·조건</p>
<p class="pth">구성</p>
<p class="pth right">가격</p>
</div>
<div class="prow">
<p class="pname">매장 입점 기본형</p>
<p class="pcond">업종 구분 없음</p>
<p class="pdesc">매장 계정 등록(영업시간, 주소, 전화번호, 리뷰와 별점 관리)</p>
<p class="pprice">10만 원</p>
</div>
<div class="prow">
<p class="pname">매장 입점 고급형(1년)</p>
<p class="pcond">식당 · 쿠폰(단체구매) 상품 진행 시</p>
<p class="pdesc">매장 계정 등록, 매장 꾸미기 지원, 순위와 노출 관리</p>
<p class="pprice">100만 원</p>
</div>
<div class="prow">
<p class="pname">매장 입점 고급형(1년)</p>
<p class="pcond">식당</p>
<p class="pdesc">매장 계정 등록, 매장 꾸미기 지원, 순위와 노출 관리</p>
<p class="pprice">150만 원</p>
</div>
<div class="prow">
<p class="pname">매장 입점 고급형(1년)</p>
<p class="pcond">일반상점</p>
<p class="pdesc">매장 계정 등록, 매장 꾸미기 지원, 순위와 노출 관리</p>
<p class="pprice">150만 원</p>
</div>
<div class="prow">
<p class="pname">매장 입점 고급형(1년)</p>
<p class="pcond">병원</p>
<p class="pdesc">매장 계정 등록, 매장 꾸미기 지원, 고객 예약 기능 지원</p>
<p class="pprice">250만 원</p>
</div>
</div>
<p class="foot-src">모든 상품가격은 부가세 별도 · 고급형은 1년 기준</p>
<p class="foot-pg">16</p>
</section>
</div>
<div class="frame" data-n="17" hidden>
<section id="process">
<div class="head">
<p class="eyebrow"><span class="dot">●</span> PROCESS</p>
<h2 class="title">상담부터 결과 공유까지 <span class="pk">다섯 단계</span>로 진행합니다</h2>
</div>
<div class="grid5 grow">
<div class="tile" style="padding:32px 28px;gap:8px">
<p class="step">01</p>
<h3 class="h3 push">상담</h3>
<p class="note">매장과 목표를 듣고 맞는 상품을 제안합니다.</p>
</div>
<div class="tile" style="padding:32px 28px;gap:8px">
<p class="step">02</p>
<h3 class="h3 push">계약·준비</h3>
<p class="note">상품을 확정하고 계정 등록에 필요한 자료를 받습니다.</p>
</div>
<div class="tile" style="padding:32px 28px;gap:8px">
<p class="step">03</p>
<h3 class="h3 push">계정 개통</h3>
<p class="note">샤오홍슈 공식계정과 따중디엔핑 매장을 엽니다.</p>
</div>
<div class="tile" style="padding:32px 28px;gap:8px">
<p class="step">04</p>
<h3 class="h3 push">체험단 진행</h3>
<p class="note">방문 일정을 공유하고 촬영과 업로드를 진행합니다.</p>
</div>
<div class="tile" style="padding:32px 28px;gap:8px">
<p class="step">05</p>
<h3 class="h3 push">운영·공유</h3>
<p class="note">리뷰와 노출 순위를 관리하고 결과를 공유합니다.</p>
</div>
</div>
<p class="takeaway">진행 중 일정과 이슈는 <span class="pk">담당자가 실시간으로 공유합니다</span></p>
<p class="foot-pg">17</p>
</section>
</div>
<div class="frame" data-n="18" hidden>
<section id="closing" class="dark">
<div class="cover-glow"></div>
<img decoding="async" src="/china-marketing/world-dots-dark.png" alt="" style="position:absolute;left:-922px;top:10px;width:2600px;height:1326px;object-fit:contain">
<img decoding="async" src="/china-marketing/pin.svg" alt="중국" style="position:absolute;left:1430px;top:329px;width:60px;height:68px;object-fit:contain">
<img decoding="async" src="/china-marketing/pin.svg" alt="한국" style="position:absolute;left:1518px;top:325px;width:84px;height:95px;object-fit:contain">
<img decoding="async" src="/china-marketing/pin.svg" alt="중국" style="position:absolute;left:1480px;top:414px;width:60px;height:68px;object-fit:contain">
<p class="cover-eyebrow">CONTACT</p>
<img decoding="async" src="/china-marketing/logo-white.svg" alt="Luby" style="position:absolute;left:128px;top:270px;width:236px;height:75px;object-fit:contain">
<h1 class="display" style="position:absolute;left:128px;top:385px;width:1200px">감사합니다</h1>
<p class="cover-sub" style="top:540px">상담과 견적 문의는 아래 연락처로 받습니다.</p>
<div class="row" style="position:absolute;left:128px;top:640px;width:960px;height:170px">
<div class="tile" style="padding:32px;gap:8px">
<p class="label">(주)플랜더 이동욱 대표</p>
<h3 class="h3"><a class="tel" href="tel:01028528248">010-2852-8248</a></h3>
</div>
<div class="tile" style="padding:32px;gap:8px">
<p class="label">(주)플랜더 최승우 실장</p>
<h3 class="h3"><a class="tel" href="tel:01067484554">010-6748-4554</a></h3>
</div>
</div>
<p class="cover-meta"><b class="white">주식회사 플랜더</b><br>luby.im · www.plander.io</p>
</section>
</div>
</main>
<nav class="bar" aria-label="슬라이드 이동">
<span class="bar-title">루비AI 중국마케팅 서비스 소개서 2027</span>
<button type="button" id="prev" aria-label="이전 슬라이드"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></button>
<span class="bar-count" id="count" aria-live="polite">01 / 18</span>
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
