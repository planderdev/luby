/**
 * 시딩 소통 멘트 — 제안부터 정산까지 일곱 단계. 중괄호로 묶은 말은 계정 값이나 보드 공통 정보로 채운다.
 * 기본 멘트는 냉동 식품 시딩을 기준으로 썼고, 보드마다 화면에서 고친 멘트(seeding_boards.copies)가 우선한다.
 */
export type SeedingKind = "paid" | "trial";
export const SEEDING_STEPS = ["제안", "조건 협의", "배송 정보", "발송과 수령", "촬영과 확인", "업로드", "정산"] as const;

export type StepInfo = { desc: string; checks: string[]; next: string };
export const STEP_INFO: Record<SeedingKind, StepInfo[]> = {
paid:[
 { desc: "계정마다 다른 1차 문안을 보내고 답을 기다립니다. 소속사가 있으면 DM 대신 메일로 보냅니다.", checks: ["1차 제안 보냄","회신 받음"], next: "관심 있다는 답이 오면 조건 협의로 넘깁니다."},
 { desc: "제작비, 게시일, 같은 품목 제한 기간을 확인하고 한 번에 정리해 다시 보냅니다.", checks: ["제작비 합의","게시일 합의","제한 기간 확인","사업자 여부 확인","계약서 서명"], next: "계약서 서명이 끝나야 제품을 보냅니다."},
 { desc: "냉동 택배라 주소만큼 받는 요일이 중요합니다. 주소는 양식으로 받고 이 화면에는 적지 않습니다.", checks: ["받는 분과 연락처 받음","주소 받음","받을 요일 확인","발송처에 전달"], next: "네 가지가 모두 모이면 발송합니다."},
 { desc: "송장을 알리고, 도착한 날 냉동 보관까지 확인합니다.", checks: ["발송함","송장 안내","수령 확인"], next: "녹거나 깨지지 않고 받았다는 답이 오면 촬영으로 넘깁니다."},
 { desc: "가이드는 세 가지만 전합니다. 초안에서는 제품명, 광고 표기, 링크만 확인하고 내용에는 관여하지 않습니다.", checks: ["가이드 전달","초안 받음","확인 회신"], next: "확인 회신을 보내면 업로드로 넘깁니다."},
 { desc: "게시 전날 표기와 링크를 한 번 더 알리고, 올라온 게시물을 확인합니다.", checks: ["릴스 게시 확인","제품명 확인","광고 표기 확인","스토리 링크 확인"], next: "네 가지가 맞으면 정산으로 넘깁니다."},
 { desc: "게시 7일 뒤 인사이트를 받고, 서류를 확인해 입금합니다.", checks: ["인사이트 받음","정산 서류 받음","입금함","입금 안내"], next: "입금 안내까지 보내면 완료입니다."}],
trial:[
 { desc: "계정마다 다른 1차 문안을 보내고 답을 기다립니다. 소속사가 있으면 DM 대신 메일로 보냅니다.", checks: ["1차 제안 보냄","회신 받음"], next: "관심 있다는 답이 오면 조건 협의로 넘깁니다."},
 { desc: "제품을 받고 릴스 1편을 올리는 조건에 동의하는지 글로 남깁니다.", checks: ["게시 조건 동의","제한 기간 확인"], next: "동의 답장을 받으면 배송 정보를 요청합니다."},
 { desc: "냉동 택배라 주소만큼 받는 요일이 중요합니다. 주소는 양식으로 받고 이 화면에는 적지 않습니다.", checks: ["받는 분과 연락처 받음","주소 받음","받을 요일 확인","발송처에 전달"], next: "네 가지가 모두 모이면 발송합니다."},
 { desc: "송장을 알리고, 도착한 날 냉동 보관까지 확인합니다. 수령일부터 14일을 셉니다.", checks: ["발송함","송장 안내","수령 확인"], next: "녹거나 깨지지 않고 받았다는 답이 오면 촬영으로 넘깁니다."},
 { desc: "가이드는 한 번만 보냅니다. 체험은 게시 전 확인을 하지 않습니다.", checks: ["가이드 전달"], next: "가이드를 보냈으면 업로드로 넘기고 14일을 기다립니다."},
 { desc: "수령 뒤 14일 안에 올리는 조건입니다. 기한이 지나면 한 번만 여쭙습니다.", checks: ["릴스 게시 확인","제품명 확인","제품 제공 표기 확인"], next: "세 가지가 맞으면 마무리로 넘깁니다."},
 { desc: "입금할 금액은 없습니다. 감사 인사로 마무리하고 영상 재사용은 따로 묻습니다.", checks: ["마무리 인사"], next: "인사를 보내면 완료입니다."}]};

const G_MAIN=`영상에는 세 가지만 담아 주세요.
1. 제품명: "{영상 속 제품명}" (말이나 자막으로 한 번 이상)
2. 포장: 냉동실에서 꺼내거나 뜯는 장면 한 컷
3. 집에서 조리해 드시는 장면

맛과 맵기는 드셔 보신 그대로 말씀해 주시면 됩니다. 다만 체중 감량이나 혈당처럼 건강 효과를 말하는 표현은 빼 주세요.`;

export type SeedingMessage = {
  id: string;
  step: number;
  kind: SeedingKind | "both";
  when: string;
  hint?: string;
  /** 보낸 뒤 다음 연락까지 일수. 0이면 예약하지 않음 */
  wait: number;
  paidWait?: number;
  situational?: boolean;
  /** 계정별 1차 문안(offer_text)을 쓰는 멘트 */
  offer?: boolean;
  text?: string;
  paidText?: string;
  trialText?: string;
  /** 보드에서 새로 만든 멘트 */
  custom?: boolean;
};
export const SEEDING_MESSAGES: SeedingMessage[] = [
 { id: "s1-offer", step: 0, kind: "both", when: "첫 연락", hint: "계정마다 문안이 다릅니다", wait: 3, offer: true},
 { id: "s1-nudge", step: 0, kind: "both", when: "3일 동안 답이 없을 때", hint: "한 번만 보냅니다", wait: 4, situational: true, text: `안녕하세요 {이름}님, 며칠 전 {브랜드} 협업을 제안드린 {보내는 사람}입니다. 메시지가 묻혔을까 해서 한 번만 더 여쭙니다. 관심 있으시면 편하게 답장 주시고, 이번에 어려우시면 답하지 않으셔도 괜찮습니다.`},
 { id: "s1-no", step: 0, kind: "both", when: "거절 답장을 받았을 때", hint: "이유를 되묻지 않습니다", wait: 0, situational: true, text: `알려주셔서 감사합니다, {이름}님. 다음에 더 잘 맞는 제품으로 다시 인사드리겠습니다. 올려 주시는 영상은 계속 잘 보겠습니다.`},

 { id: "s2p-terms", step: 1, kind: "paid", when: "단가와 일정을 들은 뒤", hint: "조건을 한 번에 정리합니다", wait: 2, text: `{이름}님, 답장 감사합니다. 말씀해 주신 내용을 아래처럼 정리했습니다.

제작비: {제작비}
게시물: 릴스 1편(세로 9:16, 약 30초), {스토리 구성}
게시일: {게시일}
게시 전 확인: 제품명, 광고 표기, 링크만 봅니다
게시 7일 뒤: 인사이트 화면 공유
입금: {입금 기준}
영상 재사용: 이번 조건에 없으며, 필요하면 따로 제안드립니다

맞으면 "확인"이라고 답장 주세요. 정산 준비를 위해 사업자(세금계산서 발행)이신지 개인이신지도 함께 알려주실 수 있을까요?`},
 { id: "s2p-price", step: 1, kind: "paid", when: "단가가 예산보다 높을 때", hint: "가능한 금액을 먼저 정한 뒤 보냅니다", wait: 2, situational: true, text: `{이름}님, 제작비 알려주셔서 감사합니다. 이번에 저희가 드릴 수 있는 금액은 {제작비}입니다. 이 금액에 맞춰 구성을 조정하는 방법도 있으니, 가능하신 범위를 편하게 말씀해 주실 수 있을까요?`},
 { id: "s2p-rival", step: 1, kind: "paid", when: "다른 브랜드 제한 기간이 남았을 때", hint: "끝나는 날 이후로 잡습니다", wait: 2, situational: true, text: `{이름}님, 알려주셔서 감사합니다. 제한 기간이 끝난 뒤로 게시일을 잡겠습니다. 끝나는 날짜와 그 뒤 가능하신 게시일을 알려주실 수 있을까요?`},
 { id: "s2p-contract", step: 1, kind: "paid", when: "조건에 확인 답장을 받은 뒤", hint: "계약서는 메일로 보냅니다", wait: 2, text: `확인 감사합니다, {이름}님. 정리한 내용 그대로 계약서를 보내드리겠습니다. 계약서를 받으실 메일 주소를 알려주세요. 서명이 끝나면 바로 제품 발송을 준비하겠습니다.`},
 { id: "s2t-terms", step: 1, kind: "trial", when: "관심 있다는 답을 받은 뒤", hint: "게시 조건을 글로 남깁니다", wait: 2, text: `{이름}님, 답장 감사합니다. 진행 내용은 아래와 같습니다.

드리는 것: {제공 제품}
부탁드리는 것: 릴스 1편(세로 9:16, 길이 자유)
올리는 때: 제품을 받으신 뒤 14일 이내
표기: 캡션 첫 줄에 "제품 제공" 또는 "협찬"
게시 전 확인: 없습니다

이대로 괜찮으시면 "확인"이라고 답장 주세요. 바로 배송 정보를 여쭙겠습니다.`},
 { id: "s2t-fee", step: 1, kind: "trial", when: "제품만으로는 어렵다고 할 때", hint: "바로 약속하지 않습니다", wait: 2, situational: true, text: `{이름}님, 말씀 감사합니다. 희망하시는 제작비와 가능하신 게시 시기를 알려주시면, 유료 협업으로 진행할 수 있는지 확인하고 다시 말씀드리겠습니다. 아직 확정 전이라 바로 약속드리지 못하는 점 양해 부탁드립니다.`},

 { id: "s3-ask", step: 2, kind: "both", when: "조건이 확정된 뒤", hint: "주소지 인터뷰", wait: 2, text: `{이름}님, 이제 제품을 보내드리려고 합니다. 아래 양식에 적어 주세요.
{배송 정보 양식}

여쭙는 내용은 여섯 가지입니다.
1. 받으시는 분 성함
2. 연락처
3. 주소와 우편번호
4. 공동현관 출입 방법
5. 냉동 택배를 바로 받으실 수 있는 요일
6. 못 받으실 때 맡길 곳

적어 주신 정보는 {발송처}, 택배사에 전달해 배송에만 쓰고, {정보 보관 기간} 뒤에 삭제합니다.`},
 { id: "s3-dm", step: 2, kind: "both", when: "DM으로 주소를 바로 보내 왔을 때", hint: "옮겨 적은 뒤 삭제를 권합니다", wait: 0, situational: true, text: `{이름}님, 보내주신 정보 잘 받아 적었습니다. DM에 주소가 남지 않도록 보내신 메시지는 지우셔도 됩니다. 냉동 택배를 바로 받으실 수 있는 요일만 한 번 더 알려주실 수 있을까요?`},
 { id: "s3-nudge", step: 2, kind: "both", when: "2일 동안 양식이 비어 있을 때", hint: "", wait: 2, situational: true, text: `{이름}님, 배송 정보 양식이 아직 비어 있어 여쭙습니다. 적어 주시면 가장 빠른 발송일에 맞춰 보내드리겠습니다. 양식이 열리지 않으면 편하게 말씀해 주세요.
{배송 정보 양식}`},
 { id: "s3-got", step: 2, kind: "both", when: "정보를 모두 받은 뒤", hint: "주소를 다시 적지 않습니다", wait: 0, text: `{이름}님, 배송 정보 잘 받았습니다. {발송일}에 냉동 택배로 보내드리겠습니다. 받으시는 날을 바꿔야 하면 발송 전날까지 알려주세요.`},

 { id: "s4-ship", step: 3, kind: "both", when: "발송한 날", hint: "", wait: 2, text: `{이름}님, 오늘 제품을 보냈습니다.
제품: {제공 제품}
송장: {송장}

도착하면 바로 냉동실(-18℃ 이하)에 넣어 주세요. 녹았거나 포장이 깨져 있으면 사진과 함께 알려주세요. 다시 보내드리겠습니다.`},
 { id: "s4-check", step: 3, kind: "both", when: "도착 예정일 다음 날", hint: "", wait: 1, text: `{이름}님, 제품 잘 받으셨을까요? 꽁꽁 언 상태로 도착했는지만 알려주시면 촬영 안내를 이어서 보내드리겠습니다.`},
 { id: "s4-broken", step: 3, kind: "both", when: "녹거나 깨져서 도착했을 때", hint: "먼저 사과하고 다시 보냅니다", wait: 1, situational: true, text: `{이름}님, 불편을 드려 죄송합니다. 받으신 제품은 드시지 마시고 폐기해 주세요. 새 제품으로 다시 보내드리겠습니다. 다음으로 받으실 수 있는 요일을 알려주실 수 있을까요? 게시 일정도 그만큼 뒤로 옮기겠습니다.`},

 { id: "s5p-guide", step: 4, kind: "paid", when: "수령을 확인한 뒤", hint: "", wait: 0, text: `{이름}님, 잘 도착했다니 다행입니다. 촬영 안내를 보내드립니다.

${G_MAIN}

전체 안내: {가이드라인 링크}
초안은 게시 3일 전까지 보내 주세요. 제품명, 광고 표기, 링크만 확인하고 편집에는 관여하지 않습니다.`},
 { id: "s5p-draft", step: 4, kind: "paid", when: "게시 3일 전까지 초안이 없을 때", hint: "", wait: 1, situational: true, text: `{이름}님, 게시일이 {게시일}이라 초안 일정을 여쭙습니다. 영상과 캡션을 언제쯤 받아볼 수 있을까요? 일정을 옮겨야 하면 편하게 말씀해 주세요.`},
 { id: "s5p-ok", step: 4, kind: "paid", when: "초안에 문제가 없을 때", hint: "하루 안에 회신합니다", wait: 0, text: `{이름}님, 영상과 캡션 잘 봤습니다. 제품명, 광고 표기, 링크 모두 맞습니다. {게시일}에 그대로 올려 주세요.`},
 { id: "s5p-fix", step: 4, kind: "paid", when: "초안을 고쳐야 할 때", hint: "세 가지 안에서만 요청합니다", wait: 1, situational: true, text: `{이름}님, 영상 잘 봤습니다. 올리시기 전에 한 가지만 고쳐 주실 수 있을까요?

고칠 곳: {수정할 곳}

나머지는 그대로 좋습니다.`},
 { id: "s5t-guide", step: 4, kind: "trial", when: "수령을 확인한 뒤", hint: "한 번만 보냅니다", wait: 14, text: `{이름}님, 잘 도착했다니 다행입니다. 촬영 안내를 보내드립니다.

${G_MAIN}

전체 안내: {가이드라인 링크}
캡션 첫 줄에 "제품 제공" 또는 "협찬"을 적어 주시고, 받으신 날부터 14일 안에 올려 주세요. 올리신 뒤 링크를 보내주시면 됩니다.`},

 { id: "s6p-eve", step: 5, kind: "paid", when: "게시 전날", hint: "", wait: 1, text: `{이름}님, 내일이 게시일입니다. 올리실 때 두 가지만 확인해 주세요.

1. 릴스: "유료 파트너십" 라벨을 켜거나 캡션 첫 줄에 "광고"
2. 스토리: 아래 링크를 링크 스티커로 넣고 광고 표기도 함께
{전용 링크}

링크는 {이름}님 전용이라 그대로 써 주세요. 올리신 뒤 게시물 주소를 보내주시면 확인하겠습니다.`},
 { id: "s6p-late", step: 5, kind: "paid", when: "게시일이 지났을 때", hint: "", wait: 1, situational: true, text: `{이름}님, 약속한 게시일({게시일})이 지나 여쭙습니다. 혹시 어려운 점이 있으실까요? 올리실 수 있는 날짜를 알려주시면 일정을 다시 맞추겠습니다.`},
 { id: "s6t-late", step: 5, kind: "trial", when: "수령 뒤 14일이 지났을 때", hint: "한 번만 여쭙습니다", wait: 0, situational: true, text: `{이름}님, 보내드린 제품은 드셔 보셨을까요? 약속한 14일이 지나 한 번만 여쭙니다. 올리실 예정이면 날짜를 알려주시고, 어려운 사정이 있으시면 편하게 말씀해 주세요.`},
 { id: "s6-tag", step: 5, kind: "both", when: "표기가 빠졌을 때", hint: "발견한 날 바로 보냅니다", wait: 1, situational: true, text: `{이름}님, 영상 잘 봤습니다. 캡션 첫 줄에 {표기 문구} 표기가 보이지 않아 연락드립니다. "더 보기"를 누르지 않아도 보이도록 첫 줄에 넣어 주실 수 있을까요? 추천보증 심사지침에 따라 꼭 필요한 표기입니다.`},
 { id: "s6-ok", step: 5, kind: "both", when: "게시물을 확인한 뒤", hint: "", wait: 0, paidText: `{이름}님, 올려 주신 릴스와 스토리 확인했습니다. 맛있게 담아 주셔서 감사합니다. 7일 뒤에 인사이트 화면을 여쭙고 정산을 이어서 안내드리겠습니다.`, trialText: `{이름}님, 올려 주신 릴스 확인했습니다. 맛있게 담아 주셔서 감사합니다.`, paidWait: 7},

 { id: "s7p-insight", step: 6, kind: "paid", when: "게시 7일 뒤", hint: "", wait: 2, text: `{이름}님, 릴스를 올리신 지 7일이 됐습니다. 인사이트 화면을 캡처해 보내주실 수 있을까요? 필요한 숫자는 조회, 도달, 저장, 공유와 스토리 링크 클릭입니다.`},
 { id: "s7p-biz", step: 6, kind: "paid", when: "사업자나 소속사일 때", hint: "세금계산서", wait: 3, text: `{이름}님, 인사이트 감사합니다. 정산을 위해 {제작비} 금액으로 세금계산서를 발행해 주세요. 발행에 필요한 저희 사업자 정보는 메일로 보내드리겠습니다. 입금 계좌도 메일로 회신해 주세요.

입금: {입금 기준}`},
 { id: "s7p-person", step: 6, kind: "paid", when: "개인일 때", hint: "원천징수 3.3%", wait: 3, text: `{이름}님, 인사이트 감사합니다. 개인으로 정산하시면 {제작비}에서 원천징수 3.3%를 뺀 금액이 입금됩니다. 신고에 필요한 정보와 입금 계좌는 아래 양식에 적어 주세요.
{정산 정보 양식}

주민등록번호와 계좌번호는 DM으로 보내지 말아 주세요.
입금: {입금 기준}`},
 { id: "s7p-paid", step: 6, kind: "paid", when: "입금한 날", hint: "", wait: 0, text: `{이름}님, 오늘 제작비를 입금했습니다. 확인해 보시고 금액이 다르면 바로 알려주세요. 함께해 주셔서 감사합니다. 다음 제품이 나오면 다시 인사드리겠습니다.`},
 { id: "s7p-delay", step: 6, kind: "paid", when: "입금이 늦어질 때", hint: "묻기 전에 먼저 알립니다", wait: 0, situational: true, text: `{이름}님, 약속드린 입금일을 지키지 못하게 되어 먼저 말씀드립니다. {새 입금일}에 입금하겠습니다. 기다리시게 해 죄송합니다.`},
 { id: "s7t-bye", step: 6, kind: "trial", when: "게시물을 확인하고 나서", hint: "", wait: 0, text: `{이름}님, 이번 체험에 함께해 주셔서 감사합니다. 올려 주신 영상은 {이름}님의 것이라 저희가 광고나 다른 채널에 따로 쓰지 않습니다. 쓰고 싶을 때는 기간과 비용을 먼저 제안드리겠습니다.`},
 { id: "s7t-reuse", step: 6, kind: "trial", when: "영상을 광고에 쓰고 싶을 때", hint: "서면 합의 전에는 쓰지 않습니다", wait: 3, situational: true, text: `{이름}님, 올려 주신 영상의 반응이 좋아 {브랜드} 광고에도 쓰고 싶습니다. 쓸 채널, 기간, 편집 범위와 비용을 정리해 제안드려도 괜찮을까요?`},
];

/** 보드 공통 정보 — 모든 계정 멘트에 들어간다 */
export const COMMON_FIELDS: { key: string; placeholder: string; help: string }[] = [
  { key: "브랜드", placeholder: "예: 저당닭발 탄단단", help: "제안과 재사용 멘트에 들어가요" },
  { key: "보내는 사람", placeholder: "예: 루비", help: "\"제안드린 루비입니다\"처럼 쓰여요" },
  { key: "제공 제품", placeholder: "예: 당당닭발 150g 2팩", help: "보내는 제품과 수량" },
  { key: "영상 속 제품명", placeholder: "예: 탄단단 당당닭발", help: "말이나 자막으로 불러 줄 이름" },
  { key: "스토리 구성", placeholder: "예: 링크 스토리 1컷", help: "유료 릴스 조건에 들어가요" },
  { key: "입금 기준", placeholder: "예: 세금계산서 받은 달의 다음 달 10일", help: "조건 정리와 정산 멘트에 들어가요" },
  { key: "배송 정보 양식", placeholder: "https://", help: "주소를 받을 폼 주소" },
  { key: "발송처", placeholder: "예: 탄단단", help: "누가 제품을 보내는지" },
  { key: "정보 보관 기간", placeholder: "예: 게시 확인 30일", help: "주소를 언제 지우는지" },
  { key: "가이드라인 링크", placeholder: "https://", help: "크리에이터에게 보낼 안내 문서 주소" },
  { key: "정산 정보 양식", placeholder: "https://", help: "주민등록번호와 계좌를 받을 안전한 폼 주소" },
];
export const COMMON_DEFAULTS: Record<string, string> = { "보내는 사람": "루비", "스토리 구성": "링크 스토리 1컷" };

/** 보드에서 새로 만든 멘트(seeding_boards.templates). 기본 멘트와 같은 자리에 함께 보인다 */
export type CustomTemplate = { id: string; step: number; kind: SeedingKind | "both"; when: string; hint: string; wait: number; text: string };
export const CUSTOM_ID = /^c-[a-z0-9]{6,24}$/;
export const fromCustom = (t: CustomTemplate): SeedingMessage => ({
  id: t.id, step: t.step, kind: t.kind, when: t.when, hint: t.hint || undefined, wait: t.wait, situational: true, text: t.text, custom: true,
});

export const copyKey = (m: SeedingMessage, kind: SeedingKind) => (m.paidText ? `${m.id}-${kind}` : m.id);
export const messagesFor = (step: number, kind: SeedingKind, templates: CustomTemplate[] = []) =>
  [...SEEDING_MESSAGES, ...templates.map(fromCustom)].filter((m) => m.step === step && (m.kind === "both" || m.kind === kind));
export const defaultText = (m: SeedingMessage, kind: SeedingKind) => m.text ?? (kind === "paid" ? m.paidText : m.trialText) ?? "";

/** 멘트를 글자와 빈칸으로 나눈다. 값이 없는 칸은 { blank } 로 남는다 */
export function fillMessage(text: string, values: Record<string, string | null | undefined>) {
  return text
    .split(/(\{[^{}]+\})/)
    .filter(Boolean)
    .map((part): { text: string } | { blank: string } => {
      if (!part.startsWith("{")) return { text: part };
      const key = part.slice(1, -1);
      const v = values[key];
      return v ? { text: v } : { blank: key };
    });
}
