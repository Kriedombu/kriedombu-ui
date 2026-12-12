// 사용법 — 카드와 패널(48-55) · 원문 docs/명세/40-카드-사진-배치-차트.md
import type { Usage } from "../usage.ts"

export const CARD: Record<string, Usage> = {
  panel: {
    when: "읽는 내용 한 그룹을 담을 때 — 상세 · 설정 · 폼의 섹션, 표를 담는 패널",
    avoid:
      "눌러서 이동하면 LinkCard · 선택하면 ChoiceCard · 고치면 EditableSection · 내용 너비 래퍼(self-start · items-start · w-fit) 안에 두지 않음 — 크기 컨테인먼트라 너비 0(래퍼를 늘이거나 Row · Split의 영역에)",
    props: [
      { name: "title", of: "Panel", note: "패널 제목" },
      { name: "headingLevel", of: "Panel", note: "제목 단계(2 · 3 …)" },
      { name: "description", of: "Panel", note: "제목 아래 설명" },
      { name: "actions", of: "Panel", note: "제목 행 오른쪽 버튼" },
      {
        name: "as",
        of: "Panel",
        note: "루트 — 기본 div(제목으로 찾음) · 페이지의 큰 섹션 하나만 section + 이름(region)",
      },
    ],
    code: `import { DetailList, Panel } from "kriedombu-ui"

<Panel title="거래처 정보">
  <DetailList items={info} />
</Panel>`,
  },
  "link-card": {
    when: "상자 전체가 링크 하나 — 분류 · 안내 · 내 거래 수로 가는 그룹",
    avoid: "안에 버튼이 있으면 Panel · 상품은 ProductCard · 선택은 ChoiceCard",
    props: [
      { name: "href", of: "LinkCard", note: "갈 주소" },
      { name: "title", of: "LinkCard", note: "제목(링크 이름)" },
      { name: "description", of: "LinkCard", note: "설명 한두 줄" },
      {
        name: "media",
        of: "LinkCard",
        note: "이미지 영역(Photo 자리 표시자 · 표지) — card만",
      },
      {
        name: "orientation",
        of: "LinkCard",
        note: "vertical(그림 위) · horizontal(그림 왼쪽 — 리스트) — 그리드 밖 카드만. CardGrid 안에서는 그리드 orientation이 정함 · 제목 위 짧은 글은 eyebrow",
      },
    ],
    code: `import { CardGrid, LinkCard, Photo } from "kriedombu-ui"

<CardGrid>
  <LinkCard href="/products?cat=box" title="박스" description="택배 · 선물 박스" />
  <LinkCard
    href={\`/notice/\${notice.id}\`}
    eyebrow="공지"
    title={notice.title}
    media={<Photo src={notice.image} alt="" ratio="16:9" placeholder="stripes" />}
  />
</CardGrid>`,
  },
  "product-card": {
    when: "상품 목록 · 추천 줄 — 사진과 품목 정보(링크) + 값과 동작(링크 밖)",
    avoid: "리스트는 List · 업무 값이 없는 이동은 LinkCard",
    props: [
      {
        name: "href",
        of: "ProductCard",
        note: "상품 주소 — 사진 · 이름이 링크(수량 · 담기 action은 링크 밖)",
      },
      {
        name: "photo",
        of: "ProductCard",
        note: "사진 — { src, fit } 값(컴포넌트가 Photo로 렌더 · 비율은 템플릿이 정함)",
      },
      {
        name: "media",
        of: "ProductCard",
        note: "photo 대신 아무 그림(Photo 시드 색 플레이스홀더 등 — 그림 비율을 이미지 영역에 맞춤) · 위 글 eyebrow · 설명 description · 배지(badges)는 그림 밖 값 다음 줄(세로 photo만 사진 위)",
      },
      {
        name: "ratio",
        of: "ProductCard",
        note: "이미지 영역 비율(기본 1:1) — 그리드 밖 카드만. CardGrid 안에서는 그리드 photoRatio 하나가 정함(한 화면 한 비율)",
      },
      {
        name: "orientation",
        of: "ProductCard",
        note: "vertical · horizontal(그림 왼쪽 96 — 리스트) — 그리드 밖 카드만. CardGrid 안에서는 그리드 orientation이 정함 · variant flush · inset도 대개 CardGrid가 정함",
      },
    ],
    code: `import { CardGrid, Price, ProductCard } from "kriedombu-ui"

<CardGrid cardVariant="flush" photoRatio="1:1">
  <ProductCard href="/p/1" name="택배 박스 3호" photo={{ src }} price={<Price value="1,200원" />} />
</CardGrid>`,
  },
  disclosure: {
    when: "제목을 누르면 아래가 펼쳐질 때 — 상세 아래 내용 · 자주 묻는 질문 · 최신 하나만 보이는 접기",
    avoid: "나란히 견줄 내용은 Panel · 하단 담기 바의 접기는 StickyBar",
    props: [
      {
        name: "variant",
        of: "DisclosureGroup",
        note: "line · card · divided",
      },
      {
        name: "allowsMultipleExpanded",
        of: "DisclosureGroup",
        note: "여럿을 함께 펼침",
      },
      { name: "title", of: "DisclosureItem", note: "펼치는 제목" },
      { name: "latest", of: "LatestFold", note: "접혀도 보이는 최신 하나" },
    ],
    code: `import { DisclosureGroup, DisclosureItem } from "kriedombu-ui"

<DisclosureGroup variant="card" aria-label="자주 묻는 질문">
  <DisclosureItem id="ship" title="배송은 언제 됩니까?">오후 2시 전 주문은 당일 출고합니다.</DisclosureItem>
</DisclosureGroup>`,
  },
  "stat-tiles": {
    when: "건수 · 금액 · 짧은 글 값(등급 · 상태)을 크게 보일 때 — 대시보드 위(href가 있으면 링크 타일)",
    avoid:
      "추이는 Bars · 이름과 값 여럿은 DetailList · 글 값은 낱말 하나 둘(문장은 DetailList) · 글 값에 단위를 붙이지 않음(꼬리 글은 hint)",
    props: [
      {
        name: "tiles",
        of: "StatTiles",
        note: "타일 목록 — { id, label, value(숫자 · 짧은 글 · null), unit?(숫자만), hint?, href?, tone? }",
      },
      { name: "label", of: "StatTiles", note: "그룹 이름" },
      {
        name: "total",
        of: "StatTiles",
        note: "합계 — 숫자 타일마다 「전체의 n%」",
      },
      { name: "formatValue", of: "StatTiles", note: "숫자 값 표시 형식" },
    ],
    code: `import { StatTiles } from "kriedombu-ui"

<StatTiles label="오늘 할 일" tiles={[{ id: "wait", label: "승인 대기", value: 5, href: "/orders?st=wait" }]} />

<StatTiles label="내 현황" tiles={[{ id: "on", label: "진행 중", value: 2, unit: "개" }, { id: "tier", label: "등급", value: "플러스", hint: "기한 없음" }]} />`,
  },
  "editable-section": {
    when: "패널 안의 정보를 보다가 「수정」을 누르면 같은 위치에서 고칠 때 — 계정 · 거래처",
    avoid: "새로 만들기는 폼 화면 · 값 하나 바로 저장은 EditableTable · Switch",
    props: [
      { name: "view", of: "EditableSection", note: "볼 때 렌더" },
      { name: "form", of: "EditableSection", note: "고칠 때 필드들" },
      {
        name: "onSubmit",
        of: "EditableSection",
        note: "저장할 때 — 결과를 돌려줌",
      },
      { name: "doneMessage", of: "EditableSection", note: "저장 뒤 알림 글" },
    ],
    code: `import { DetailList, EditableSection, Field } from "kriedombu-ui"

<EditableSection
  id="address"
  title="배송지"
  view={<DetailList items={address} />}
  form={<Field label="주소" name="address" />}
  onSubmit={save}
  doneMessage="배송지를 저장했습니다"
/>`,
  },
  "summary-panel": {
    when: "본문 옆 요약(결제 금액) · 상세 오른쪽 열 · 최근 활동",
    avoid:
      "본문 너비의 정보는 Panel · 내릴 때 붙어 있게 하려고 패널에 sticky를 걸지 않음 — 템플릿의 asideSticky(DetailPage · FormPage)가 사이드 영역 슬롯째 sticky로 둠",
    props: [
      { name: "footer", of: "SummaryPanel", note: "아래 주요 액션" },
      {
        name: "items",
        of: "ActivityPanel",
        note: "활동 — { who, what, when }",
      },
      { name: "aria-label", of: "AsidePanel", note: "오른쪽 열의 이름" },
    ],
    code: `import { Button, SummaryPanel, TotalsList } from "kriedombu-ui"

<SummaryPanel title="결제 금액" footer={<Button fullWidth>주문하기</Button>}>
  <TotalsList items={lines} total={total} />
</SummaryPanel>`,
  },
  banner: {
    when: 'block — 행사 · 기획전 · 단가표 같은 홍보 패널 하나(eyebrow · 액션 둘까지 · 끝 영역 그림 · 슬라이드 Rail itemSize="full"에 장마다) · strip — 화면 맨 위 한 줄 사이트 공지(데모 · 점검)',
    avoid:
      "상태 얼럿 · 본문 안 얼럿은 Alert · 사이트 공지는 strip · 액션과 href를 함께(패널 전체 링크 안에 버튼을 둘 수 없음) · 사이드 영역 회원 패널은 Banner가 아니라 AsidePanel 안 Panel · LinkCard 컴포지션",
    props: [
      { name: "variant", of: "Banner", note: "block(기본) · strip" },
      { name: "aria-label", of: "Banner", note: "strip의 이름(필수)" },
      {
        name: "title",
        of: "Banner",
        note: "block의 제목 — href가 있으면 전체가 링크 · 위 짧은 분류 글은 eyebrow(20자 안쪽)",
      },
      {
        name: "actions",
        of: "Banner",
        note: "block 액션 둘까지(앞 = 주 버튼) — 있으면 바탕이 옅은 패널 · href와 함께 못 씀",
      },
      {
        name: "media",
        of: "Banner",
        note: "block 끝 영역 그림 — alt가 빈 글이면 장식(좁으면 숨김) · 뜻 있으면 좁을 때 글 위",
      },
    ],
    code: `import { Banner } from "kriedombu-ui"

<Banner
  eyebrow="겨울 기획전"
  title="겨울 신상품 최대 30% 할인"
  description="12월 31일까지 기획전 상품을 할인된 가격에 주문할 수 있습니다."
  actions={[
    { label: "기획전 보기", href: "/sale" },
    { label: "쿠폰 받기", href: "/coupon" },
  ]}
  media={{ alt: "", seed: "winter", cover: { title: "겨울 기획", sub: "12월" } }}
/>`,
  },
}
