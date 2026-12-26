// 사용법 — 글과 값(83-88 · 112 · 118 · 119 · 121) · 원문 docs/명세/60-이동-글.md
import type { Usage } from "../usage.ts"

export const TEXT: Record<string, Usage> = {
  "page-head": {
    when: "화면의 h1과 그 줄(상위 링크 · 배지 · 보조 줄 · 동작 슬롯) · 패널과 섹션의 h2 · h3 줄",
    avoid: "패널 안 제목만이면 Panel title",
    props: [
      { name: "title", of: "PageHead", note: "화면 제목(h1)" },
      {
        name: "parentLink",
        of: "PageHead",
        note: "{ href, label } — 제목 위 자기 줄 상위 화면 링크(현재 위치가 없는 웹 셸만 · 옛 back)",
      },
      {
        name: "size",
        of: "PageHead",
        note: "page(기본 · 밀도의 제목 크기) · display(디스플레이 스케일 큰 제목 — 영역 1024 아래 28 · 위 35 · 밀도와 상관없음)",
      },
      {
        name: "actions",
        of: "PageHead",
        note: "오른쪽 동작 · 제목 옆 상태는 badge",
      },
      { name: "action", of: "SectionHead", note: "섹션 제목 오른쪽 동작" },
    ],
    code: `import { Button, PageHead, StatusBadge } from "kriedombu-ui"

<PageHead
  title="주문 상세"
  parentLink={{ href: "/orders", label: "주문 목록" }}
  badge={<StatusBadge tone="info">배송 중</StatusBadge>}
  actions={<Button variant="outline">인쇄</Button>}
/>`,
  },
  price: {
    when: "금액과 그 아래 묶음 · 부가세 글(가격 규칙은 앱)",
    avoid: "합계 행은 TotalsList",
    props: [
      { name: "value", of: "Price", note: "금액 글" },
      { name: "note", of: "Price", note: "아래 글(「부가세 별도」)" },
      { name: "size", of: "Price", note: "md · lg" },
      { name: "isStacked", of: "Price", note: "글을 아래로 쌓음" },
    ],
    code: `import { Price } from "kriedombu-ui"

<Price value="12,000원" note="6병 묶음 · 부가세 별도" />`,
  },
  truncate: {
    when: "Truncate — n줄로 자르고 전체를 툴팁으로 · Wrap — 넘치는 낱말을 영역 안에서 끊음",
    avoid: "긴 글 전체가 중요하면 자르지 않음(Prose)",
    props: [
      { name: "lines", of: "Truncate", note: "보일 줄 수" },
      { name: "maxWidth", of: "Truncate", note: "최대 너비" },
      {
        name: "isFocusable",
        of: "Truncate",
        note: "키보드로 전체 글을 볼 수 있게",
      },
      { name: "children", of: "Wrap", note: "끊을 글" },
    ],
    code: `import { Truncate } from "kriedombu-ui"

<Truncate lines={2}>{product.description}</Truncate>`,
  },
  num: {
    when: "Num — 숫자 너비를 고르게(표 · 금액) · EmptyValue — 빈 값 「—」",
    avoid: "금액 모양은 Price",
    props: [
      { name: "isStrong", of: "Num", note: "굵게(합계 · 열쇠 값)" },
      { name: "label", of: "EmptyValue", note: "「—」 대신 접근 가능한 이름" },
    ],
    propsNote: "속성이 둘뿐 — 형태는 글자 너비만 정함",
    code: `import { EmptyValue, Num } from "kriedombu-ui"

<Num>1,240</Num>
<EmptyValue />`,
  },
  lists: {
    when: "짧은 글 여러 줄 — BulletList(앞에 체크 · 뜻이 있는 목록) · NumberList(순서가 있는 일)",
    avoid: "오류 목록은 ErrorSummary · 이름과 값은 DetailList",
    props: [
      { name: "items", of: "BulletList", note: "항목 배열" },
      {
        name: "mark",
        of: "BulletList",
        note: "앞 표시 — check(기본) · disc 점(본 것 체크 · 안 본 것 점처럼 가를 때) · none. 표시는 읽지 않으니 뜻이 있으면 항목 글로",
      },
      { name: "items", of: "NumberList", note: "순서 있는 항목 배열" },
    ],
    code: `import { BulletList } from "kriedombu-ui"

<BulletList items={["당일 출고", "묶음 할인", "세금계산서 발행"]} />`,
  },
  avatar: {
    when: "사람 이름의 첫 글자나 사진 — 활동의 「누가」 · 사용자 메뉴",
    avoid: "항목마다 아바타를 달지 않음",
    props: [
      { name: "name", of: "Avatar", note: "이름 — 첫 글자 · 읽는 이름" },
      { name: "src", of: "Avatar", note: "사진 주소(없으면 첫 글자)" },
      { name: "size", of: "Avatar", note: "sm · md · lg · text" },
      { name: "description", of: "Person", note: "이름 아래 글(역할)" },
    ],
    code: `import { Person } from "kriedombu-ui"

<Person name="김하나" description="관리자" />`,
  },
  "code-kbd": {
    when: "Code — 주문 번호 같은 코드 글 · Kbd — 키 이름",
    avoid: "여러 줄 코드 덩어리는 CodeBlock",
    props: [
      { name: "children", of: "Code", note: "코드 글" },
      { name: "isKorean", of: "Code", note: "한글이 섞인 코드 — 글꼴을 맞춤" },
      { name: "children", of: "Kbd", note: "키 이름" },
    ],
    code: `import { Code, Kbd } from "kriedombu-ui"

<Code>ORD-20261201-0042</Code>
<Kbd>Enter</Kbd>`,
  },
  "code-block": {
    when: "설치 명령 · 설정 · 짧은 코드 코드 예처럼 사람이 그대로 복사해 쓰는 여러 줄 코드 — 왼쪽 위 언어 · 오른쪽 위 복사",
    avoid:
      "글 안의 짧은 코드 글은 Code · 바꿔 쓸 값 하나만 복사하면 CopyButton",
    props: [
      {
        name: "children",
        of: "CodeBlock",
        note: "코드 — 보이는 글 그대로 복사됨",
      },
      {
        name: "lang",
        of: "CodeBlock",
        note: "왼쪽 위 언어 이름(tsx · css · bash …)",
      },
      {
        name: "copyLabel",
        of: "CodeBlock",
        note: "복사 버튼의 접근 가능한 이름(기본 「<언어> 코드 복사」)",
      },
    ],
    code: `import { CodeBlock } from "kriedombu-ui"

<CodeBlock lang="bash">{"pnpm add kriedombu-ui"}</CodeBlock>`,
  },
  prose: {
    when: "약관 · 안내 · 메일 초안처럼 문단 · 제목 · 목록 · 표가 섞인 글",
    avoid: "화면의 짧은 글에는 쓰지 않음",
    props: [
      {
        name: "children",
        of: "Prose",
        note: "HTML 글 — 형태는 컴포넌트가 정함",
      },
    ],
    propsNote: "속성이 하나뿐 — 안의 글 모양을 한 번에 정함",
    code: `import { Prose } from "kriedombu-ui"

<Prose>{terms}</Prose>`,
  },
  quote: {
    when: "원문에서 옮긴 글과 그 위치로 가는 링크(원문이 없어진 때의 형태까지)",
    avoid: "그냥 강조는 Alert · 글 속 링크는 TextLink",
    props: [
      { name: "source", of: "Quote", note: "원문 위치 — { label, href? }" },
      { name: "isGone", of: "Quote", note: "원문이 없어짐" },
      { name: "goneText", of: "Quote", note: "없어진 때의 글" },
    ],
    code: `import { Quote } from "kriedombu-ui"

<Quote source={source}>배송 전 연락 부탁드립니다.</Quote>`,
  },
  conversation: {
    when: "질문 · 답이 쌓이는 대화(AI에게 묻는 드로어 · 문의 내역) — 내 말은 오른쪽(줄의 끝), 상대 말은 왼쪽(줄의 시작) 버블",
    avoid:
      "한 번 보이는 안내는 Alert · 옮긴 글은 Quote · 활동 기록(누가 언제 무엇)은 ActivityPanel",
    props: [
      {
        name: "label",
        of: "Conversation",
        note: '목록 이름(role="log") — 새 말이 붙으면 스크린 리더가 읽음',
      },
      {
        name: "align",
        of: "ConversationMessage",
        note: "end = 내 말 · start = 상대 말",
      },
      {
        name: "author",
        of: "ConversationMessage",
        note: "보낸 이 — 말 앞에 숨은 글로 읽힘",
      },
      {
        name: "isAuthorVisible",
        of: "ConversationMessage",
        note: "보낸 이를 버블 위에 보임",
      },
      {
        name: "isPending",
        of: "ConversationMessage",
        note: "답을 만드는 중 — 점 표시 · 글 · aria-busy",
      },
    ],
    code: `import { Conversation, Prose } from "kriedombu-ui"

<Conversation label="AI에게 묻기">
  <Conversation.Message align="end" author="나">
    이번 달 회의실 예약이 가장 많은 날은?
  </Conversation.Message>
  <Conversation.Message align="start" author="도우미">
    <Prose>12월 18일 목요일, 14건입니다.</Prose>
  </Conversation.Message>
  <Conversation.Message align="start" author="도우미" isPending />
</Conversation>`,
  },
}
