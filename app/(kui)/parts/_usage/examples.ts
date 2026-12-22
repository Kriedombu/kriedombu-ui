// 사용법 추가 코드 예 — 컴포넌트 매니페스트(scripts/manifest.mjs → components/manifest/)의 코드 예 셋(stories)을 사용법 · 패키지 문서 · 예제 페이지 · 컴포넌트 데모 · 샘플 화면에서
// 다 채우지 못한 컴포넌트만 직접 더한다. 키 = 계약 컴포넌트 이름(사용법 항목 하나가 여러 이름을 덮고, 레지스트리 항목이 없는 기반 컴포넌트도 있어 slug가 아니라 이름)
// 검사: pnpm check:usage(이름이 계약 컴포넌트 · 코드 예가 그 이름을 씀 · import가 진입점에서 나감 · 컴파일 — 사용법 코드와 같은 길) · pnpm check:manifest(코드 예 셋이 찼는가)
// 글: 컴포넌트 데모의 형식을 따르고(데이터 · 처리기는 코드 예 밖 이름) · 같은 페이지의 사용법과 겹치지 않는 쓰임을 보인다
export const EXAMPLES: Readonly<Record<string, readonly string[]>> = {
  AdminFrame: [
    `import { AdminFrame } from "kriedombu-ui"

// 접힘을 앱 상태로 쥐고(isRail · onRailChange) 지금 위치를 앱이 정한다(current — 안 주면 주소로 고름)
<AdminFrame
  brand={{ name: "관리" }}
  nav={groups}
  crumbs={crumbs}
  user={{ name: me.name, description: me.role }}
  isRail={isRail}
  onRailChange={setIsRail}
  current={activeHref}
>
  {children}
</AdminFrame>`,
  ],
  AlertActions: [
    `import { Alert, AlertActions, Button } from "kriedombu-ui"

<Alert tone="danger" title="결제를 마치지 못했습니다" description="카드 한도를 확인해 주십시오.">
  <AlertActions>
    <Button onPress={retry}>다시 결제</Button>
  </AlertActions>
</Alert>`,
    `import { Alert, AlertActions, ButtonLink } from "kriedombu-ui"

<Alert tone="info" title="배송지가 없습니다">
  <AlertActions>
    <ButtonLink href="/account/address">배송지 추가</ButtonLink>
  </AlertActions>
</Alert>`,
  ],
  AriaRouter: [
    `import { AriaRouter } from "kriedombu-ui"

// Next가 아닌 앱 — 앱 라우터의 이동 함수를 전달한다(Next 앱은 kriedombu-ui/next의 라우터 컴포넌트)
<AriaRouter navigate={(href) => navigate(href)} locale="ko-KR" timeZone="Asia/Seoul">
  {children}
</AriaRouter>`,
    `import { AppLink, AriaRouter } from "kriedombu-ui"

<AriaRouter navigate={(href) => history.pushState(null, "", href)}>
  <AppLink href="/orders">주문 목록</AppLink>
</AriaRouter>`,
  ],
  AxisBars: [
    `import { AxisBars } from "kriedombu-ui"

<AxisBars
  label="맛 지표"
  data={[
    { label: "단맛", value: 0.6, start: "약함", end: "강함" },
    { label: "신맛", value: 0.3, start: "약함", end: "강함" },
  ]}
  formatValue={(v) => \`\${Math.round(v * 5)}/5\`}
/>`,
  ],
  BackForwardRefresh: [
    `import { BackForwardRefresh } from "kriedombu-ui/app/next"

// 앱 레이아웃에 한 번 — 뒤로 · 앞으로 온 화면의 서버 데이터를 새로 받는다
<body>
  {children}
  <BackForwardRefresh />
</body>`,
    `import { BackForwardRefresh } from "kriedombu-ui/app/next"
import { NextRouter } from "kriedombu-ui/next"

<NextRouter>
  {children}
  <BackForwardRefresh />
</NextRouter>`,
  ],
  BackToTop: [
    `import { BackToTop } from "kriedombu-ui"

<BackToTop mainId="main" offset={800} label="맨 위로" />`,
  ],
  CellEnd: [
    `import { CellEnd, CellLink, type Column } from "kriedombu-ui"

const columns: Column<Order>[] = [
  {
    id: "co",
    label: "거래처",
    cell: (o) => (
      <CellEnd action={<CellLink href={\`/orders?co=\${o.co}\`}>이 거래처만</CellLink>}>{o.co}</CellEnd>
    ),
  },
]`,
  ],
  CellStack: [
    `import { CellStack, type Column } from "kriedombu-ui"

const columns: Column<Order>[] = [
  { id: "goods", label: "품목", cell: (o) => <CellStack sub={o.ordered}>{o.goods}</CellStack> },
]`,
    `import { CellStack } from "kriedombu-ui"

<CellStack sub="경기도 성남시 분당구 판교역로 166" isSubTruncated>
  김하나
</CellStack>`,
  ],
  CellText: [
    `import { CellText, type Column } from "kriedombu-ui"

const columns: Column<Order>[] = [
  { id: "memo", label: "요청 사항", cell: (o) => <CellText maxWidth="12rem">{o.memo}</CellText> },
]`,
  ],
  ConversationMessage: [
    `import { Conversation, ConversationMessage } from "kriedombu-ui"

// 서버 컴포넌트에서는 점 이름(Conversation.Message) 대신 이름으로 import한다
<Conversation label="AI에게 묻기">
  {turns.map((turn: ChatTurn) => (
    <ConversationMessage
      key={turn.id}
      align={turn.mine ? "end" : "start"}
      author={turn.mine ? "나" : "도우미"}
    >
      {turn.text}
    </ConversationMessage>
  ))}
</Conversation>`,
    `import { Conversation, ConversationMessage } from "kriedombu-ui"

// 답을 만드는 동안 — 내용 대신 점 표시와 글 · 그 말에 aria-busy
<Conversation label="AI에게 묻기">
  <ConversationMessage align="end" author="나">
    {question}
  </ConversationMessage>
  <ConversationMessage align="start" author="도우미" isPending />
</Conversation>`,
    `import { Conversation, ConversationMessage } from "kriedombu-ui"

// 여럿이 말하는 문의 내역 — 보낸 이를 버블 위에 보인다
<Conversation label="문의 내역">
  {messages.map((m: InquiryMessage) => (
    <ConversationMessage
      key={m.id}
      align={m.fromCustomer ? "end" : "start"}
      author={m.author}
      isAuthorVisible
    >
      {m.body}
    </ConversationMessage>
  ))}
</Conversation>`,
  ],
  CountBadgeAnchor: [
    `import { Bell } from "lucide-react"
import { CountBadgeAnchor, IconButton } from "kriedombu-ui"

<CountBadgeAnchor count={unread} label={(n) => \`읽지 않은 알림 \${n}건\`}>
  <IconButton label="알림" icon={<Bell />} />
</CountBadgeAnchor>`,
    `import { SlidersHorizontal } from "lucide-react"
import { CountBadgeAnchor, IconButton } from "kriedombu-ui"

<CountBadgeAnchor count={applied} max={9} label={(n) => \`필터 \${n}개 적용\`}>
  <IconButton label="필터" icon={<SlidersHorizontal />} variant="ghost" />
</CountBadgeAnchor>`,
    `import { ShoppingCart } from "lucide-react"
import { CountBadgeAnchor, IconButton } from "kriedombu-ui"

<CountBadgeAnchor count={cart.length} max={99}>
  <IconButton label="장바구니" icon={<ShoppingCart />} onPress={openCart} />
</CountBadgeAnchor>`,
  ],
  EditableSections: [
    `import { DetailList, EditableSection, EditableSections, Field } from "kriedombu-ui"

<EditableSections defaultEditing={null}>
  <EditableSection
    id="contact"
    title="담당자"
    view={<DetailList items={contact} />}
    form={<Field label="담당자 이름" name="name" />}
    onSubmit={saveContact}
    doneMessage="담당자를 저장했습니다"
  />
  <EditableSection
    id="address"
    title="배송지"
    view={<DetailList items={address} />}
    form={<Field label="주소" name="address" />}
    onSubmit={saveAddress}
    doneMessage="배송지를 저장했습니다"
  />
</EditableSections>`,
  ],
  FieldLinks: [
    `import { AppLink, Field, FieldLinks } from "kriedombu-ui"

<Field
  label="사업자 등록 번호"
  name="biz"
  errorMessage={
    <>
      이미 등록된 번호입니다.{" "}
      <FieldLinks>
        <AppLink href="/login">로그인</AppLink> · <AppLink href="/help/biz">번호 문의</AppLink>
      </FieldLinks>
    </>
  }
/>`,
    `import { AppLink, FieldLinks, TextArea } from "kriedombu-ui"

<TextArea
  label="요청 사항"
  name="memo"
  errorMessage={
    <>
      500자까지 적을 수 있습니다.{" "}
      <FieldLinks>
        <AppLink href="/help/order">주문 도움말</AppLink>
      </FieldLinks>
    </>
  }
/>`,
  ],
  FilterToggle: [
    `import { FilterDrawer, FilterPanel, FilterToggle, Row, SearchField } from "kriedombu-ui"

// 검색 줄 끝 — 필터 영역이 숨는 너비에서만 버튼이 보이고, 드로어는 링크 형식(주소가 조건)
<Row justify="between">
  <SearchField label="상품 검색" name="q" />
  <FilterToggle>
    <FilterDrawer placement="auto" count={filterCount} resetHref={PATH}>
      <FilterPanel groups={groups} />
    </FilterDrawer>
  </FilterToggle>
</Row>`,
  ],
  InputGroup: [
    `import { InputGroup } from "kriedombu-ui"

<InputGroup suffix="원" inputLabel="최소 주문 금액" isNumeric placeholder="0" />`,
    `import { Button, InputGroup } from "kriedombu-ui"

<InputGroup prefix="@" inputLabel="아이디" suffix={<Button variant="outline">중복 확인</Button>} />`,
  ],
  LatestFold: [
    `import { LatestFold } from "kriedombu-ui"

<LatestFold
  title="공지"
  latest={{ title: "설 연휴 배송 안내", href: "/notice/12" }}
  items={notices.map((n: Notice) => ({ title: n.title, href: \`/notice/\${n.id}\`, date: n.date }))}
  more={{ label: "공지 모두 보기", href: "/notice" }}
/>`,
  ],
  Legend: [
    `import { Bars, ChartFrame, Legend } from "kriedombu-ui"

<ChartFrame title="결제 수단" summary="카드가 가장 많습니다(62%)">
  <Bars name="결제 건수" data={methods} />
  <Legend
    label="결제 수단"
    rows={[
      { label: "카드", value: 62, share: 62 },
      { label: "계좌 이체", value: 38, share: 38 },
    ]}
  />
</ChartFrame>`,
  ],
  LineCard: [
    `import { LineCard, Photo } from "kriedombu-ui"

<LineCard
  media={<Photo alt="택배 박스 2호" ratio="1:1" />}
  code="BX-002"
  title="택배 박스 2호"
  href="/products/bx-002"
  description="300 × 200 × 150 · 묶음 20장"
  notice={{ tone: "warning", text: "재고가 10묶음 남았습니다" }}
  amount="12,000원"
/>`,
  ],
  LineCardList: [
    `import { EmptyState, LineCard, LineCardList } from "kriedombu-ui"

<LineCardList
  label="담은 품목"
  lines={lines}
  busyId={busyId}
  onRemove={remove}
  onUndo={undo}
  empty={<EmptyState title="담은 품목이 없습니다" variant="line" />}
  renderLine={(l) => <LineCard title={l.name} />}
/>`,
    `import { LineCard, LineCardList, QuantityField } from "kriedombu-ui"

<LineCardList
  label="주문할 품목"
  lines={items}
  onRemove={(id) => removeItem(id)}
  onUndo={(id) => restoreItem(id)}
  renderLine={(l) => (
    <LineCard title={l.name} quantity={<QuantityField itemName={l.name} value={qty[l.id]} onChange={setQty} />} />
  )}
/>`,
  ],
  LinkTiles: [
    `import { LinkCard, LinkTiles } from "kriedombu-ui"

<LinkTiles aria-label="분류">
  <LinkCard layout="tile" href="/products?cat=box" title="박스" />
  <LinkCard layout="tile" href="/products?cat=tape" title="테이프" />
  <LinkCard layout="tile" href="/products?cat=bag" title="봉투" />
</LinkTiles>`,
    `import { LinkCard, LinkTiles } from "kriedombu-ui"

<LinkTiles aria-label="자주 찾는 분류">
  {categories.map((c: Category) => (
    <LinkCard key={c.id} layout="tile" href={\`/products?cat=\${c.id}\`} title={c.name} />
  ))}
</LinkTiles>`,
  ],
  ListDetailPage: [
    `import { DataTable, DetailList, EmptyState, ListDetailPage } from "kriedombu-ui"

<ListDetailPage
  header={{ title: "문의", meta: \`전체 \${total}건\` }}
  list={{ label: "문의 목록", isEmpty: total === 0, children: <DataTable label="문의 목록" columns={columns} rows={rows} /> }}
  detail={{
    label: "문의 상세",
    children: current ? <DetailList items={current.fields} /> : <EmptyState title="문의를 고르십시오" variant="line" />,
  }}
  showDetail={Boolean(current)}
  announce={current ? \`\${current.title} 상세를 열었습니다\` : ""}
/>`,
  ],
  ListPanel: [
    `import { DataTable, ListPanel, Select } from "kriedombu-ui"

<ListPanel
  searchLabel="상품 필터"
  sort={<Select label="정렬" options={SORTS} value={sort} onChange={setSort} />}
  total={total}
  allTotal={allTotal}
  unit="개"
  isLoading={isPending}
>
  <DataTable label="상품 목록" columns={columns} rows={rows} />
</ListPanel>`,
    `import { DataTable, ListPanel, SearchField } from "kriedombu-ui"

<ListPanel
  searchLabel="거래처 필터"
  toolbar={<SearchField label="거래처 검색" />}
  conditions={{ items: chips, onRemove: removeChips, onClear: clearChips }}
  total={total}
>
  <DataTable label="거래처 목록" columns={columns} rows={rows} />
</ListPanel>`,
  ],
  ListPending: [
    `import { ListPending, ListQueryProvider } from "kriedombu-ui/app/next"

<ListQueryProvider>
  {filters}
  <ListPending label="목록을 새로 불러오는 중" />
  {table}
</ListQueryProvider>`,
    `import { Row } from "kriedombu-ui"
import { ListPending } from "kriedombu-ui/app/next"

<Row justify="between">
  <h2>주문</h2>
  <ListPending />
</Row>`,
  ],
  ListQueryProvider: [
    `import { ListPending, ListQueryProvider } from "kriedombu-ui/app/next"

// 목록 화면을 감싼다 — 안의 조건 바꾸기(목록 쿼리 훅 · 검색 글 훅)가 같은 isPending을 본다
<ListQueryProvider>
  <ListPending />
  {children}
</ListQueryProvider>`,
    `import { DataTable, ListPanel } from "kriedombu-ui"
import { ListQueryProvider } from "kriedombu-ui/app/next"

<ListQueryProvider>
  <ListPanel searchLabel="주문 필터" toolbar={search} total={total}>
    <DataTable label="주문 목록" columns={columns} rows={rows} />
  </ListPanel>
</ListQueryProvider>`,
  ],
  NavDrawer: [
    `import { NavDrawer, NavDrawerRow } from "kriedombu-ui"

<NavDrawer items={menu} current={pathname} title="자재몰" wideFrom={1024}>
  <NavDrawerRow href="/cart">장바구니</NavDrawerRow>
</NavDrawer>`,
  ],
  NavDrawerRow: [
    `import { NavDrawer, NavDrawerRow } from "kriedombu-ui"

<NavDrawer items={menu} title="자재몰">
  <NavDrawerRow href="/account">내 정보</NavDrawerRow>
  <NavDrawerRow href="/orders">주문 내역</NavDrawerRow>
</NavDrawer>`,
    `import { Heart } from "lucide-react"
import { NavDrawerRow } from "kriedombu-ui"

<NavDrawerRow href="/wishlist" icon={<Heart />}>
  찜한 상품
</NavDrawerRow>`,
  ],
  NavLinks: [
    `import { NavLinks, Panel } from "kriedombu-ui"

<Panel title="내 계정">
  <NavLinks
    label="계정 메뉴"
    items={[
      { href: "/account", label: "내 정보" },
      { href: "/account/address", label: "배송지" },
    ]}
    current={pathname}
  />
</Panel>`,
  ],
  SiteFrame: [
    `import { SiteFrame } from "kriedombu-ui"

// 헤더 슬롯은 데이터로만 — 위 밴드 · 검색 · 주요 액션 · 계정 메뉴(링크 · press 그룹)
<SiteFrame
  brand={{ name: "자재몰", href: "/" }}
  nav={menu}
  navTitle="자재몰"
  navWideFrom={768}
  top={{ label: "사이트 안내", text: "설 연휴에는 배송이 멈춥니다" }}
  search={{ action: "/products", label: "상품 검색", placeholder: "상품 이름 · 코드" }}
  action={{ label: "견적 요청", href: "/quote" }}
  account={{
    name: user.name,
    description: user.email,
    items: [
      [{ label: "내 계정", href: "/me" }],
      [{ label: "로그아웃", onPress: () => signOut() }],
    ],
  }}
  footer={{ logo: true, lines: ["자재몰 · 대표 김하나"] }}
>
  {children}
</SiteFrame>`,
  ],
  NavLocation: [
    `import { NavLocation } from "kriedombu-ui"

// Next가 아닌 앱 — 라우터의 지금 주소를 셸에 전달한다(Next 앱은 kriedombu-ui/next의 위치 컴포넌트가 대신 전달한다)
<NavLocation value={{ pathname: location.pathname, search: location.search }}>
  {shell}
</NavLocation>`,
    `import { NavLocation, SiteFrame } from "kriedombu-ui"

<NavLocation value={{ pathname: location.pathname, search: location.search }}>
  <SiteFrame brand={{ name: "자재몰", href: "/" }} nav={menu} navTitle="자재몰" footer={{ lines: ["자재몰 · 대표 김하나"] }}>
    {children}
  </SiteFrame>
</NavLocation>`,
    `import { NavLocation } from "kriedombu-ui"

<NavLocation value={null}>{children}</NavLocation>`,
  ],
  NavProgress: [
    `"use client"
import { Suspense } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { NavProgress } from "kriedombu-ui"

// 질의를 읽는 사용하는 앱만 Suspense 안에 — 정적으로 미리 그리는 경로의 next build가 통과
function RouteProgress() {
  const pathname = usePathname()
  const query = useSearchParams().toString()
  return <NavProgress currentKey={\`\${pathname}?\${query}\`} />
}

export function AppProgress() {
  return (
    <Suspense fallback={null}>
      <RouteProgress />
    </Suspense>
  )
}`,
    `import { NavProgress } from "kriedombu-ui"

// 라우터가 주는 지금 위치 키 — 바뀌면 이동을 다 마친 것으로 본다
<NavProgress currentKey={routeKey} />`,
  ],
  NextRouter: [
    `import { NextRouter, RouteAnnouncer } from "kriedombu-ui/next"

<NextRouter locale="ko-KR" timeZone="Asia/Seoul">
  {children}
  <RouteAnnouncer />
</NextRouter>`,
  ],
  PhotoManager: [
    `import { PhotoManager } from "kriedombu-ui"

<PhotoManager
  label="상품 사진"
  title="사진"
  headingLevel={2}
  images={images}
  cover={cover}
  limit={10}
  accept={["image/jpeg", "image/png"]}
  acceptLabel="JPG · PNG"
  onUpload={(file, { replace }) => upload(file, replace)}
  onArrange={arrange}
  onReload={reload}
/>`,
  ],
  RowItem: [
    `import { Button, Row, RowItem } from "kriedombu-ui"

// 남는 자리를 채우는 제목 칸과 줄지 않는 버튼 칸 — 좁아지면 제목만 줄바꿈
<Row isWrap={false} gap="item">
  <RowItem width="fill">{title}</RowItem>
  <RowItem width="content">
    <Button variant="outline" onPress={edit}>
      고치기
    </Button>
  </RowItem>
</Row>`,
  ],
  ScrollTop: [
    `import { NextRouter, ScrollTop } from "kriedombu-ui/next"

<NextRouter>
  <ScrollTop />
  {children}
</NextRouter>`,
  ],
  StableLabel: [
    `import { StableLabel } from "kriedombu-ui"

<button type="submit">
  <StableLabel labels={["저장", "저장하는 중"]}>{isPending ? "저장하는 중" : "저장"}</StableLabel>
</button>`,
    `import { StableLabel } from "kriedombu-ui"

<StableLabel labels={["모두 펼치기", "모두 접기"]}>{allOpen ? "모두 접기" : "모두 펼치기"}</StableLabel>`,
    `import { StableLabel } from "kriedombu-ui"

<a href="/cart">
  <StableLabel labels={["장바구니", "장바구니(99+)"]}>{\`장바구니(\${count})\`}</StableLabel>
</a>`,
  ],
  StatusIcon: [
    `import { StatusIcon } from "kriedombu-ui"

<p role="status">
  <StatusIcon kind="success" size={16} />
  저장했습니다
</p>`,
  ],
  StatusLine: [
    `import { StatusLine } from "kriedombu-ui"

<StatusLine tone="danger">{error ? "저장하지 못했습니다" : null}</StatusLine>`,
  ],
  StickyBarItem: [
    `import { Button, StickyBar, StickyBarItem } from "kriedombu-ui"

<StickyBar
  summaryLabel="합계"
  summaryValue="36,000원"
  detailLabel="2개 품목"
  detail={
    <>
      <StickyBarItem name="택배 박스 2호" quantity="2묶음" amount="24,000원" onRemove={() => remove("bx-2")} />
      <StickyBarItem name="완충 봉투" quantity="1묶음" amount="12,000원" onRemove={() => remove("bag")} />
    </>
  }
>
  <Button>담기</Button>
</StickyBar>`,
  ],
  ThemeSync: [
    `import { ThemeScript, ThemeSync } from "kriedombu-ui"

// 테마 설정 공급자를 쓰지 않는 앱 — 다른 탭 · 기기 설정의 모드를 따라간다(공급자 안에는 이미 있다)
<html lang="ko" suppressHydrationWarning>
  <head>
    <ThemeScript />
  </head>
  <body>
    <ThemeSync />
    {children}
  </body>
</html>`,
    `import { AriaRouter, ThemeSync } from "kriedombu-ui"

// Next가 아닌 앱의 루트 — 기본 storageKey(theme)를 쓰면 테마 설정 공급자 없이 이것 하나
<AriaRouter navigate={navigate}>
  <ThemeSync />
  {children}
</AriaRouter>`,
    `import { ThemeSync } from "kriedombu-ui"

// 기본 설정(storageKey theme)으로 모드를 맞춘다 — 설정을 바꾸면 테마 설정 공급자
<body>
  {children}
  <ThemeSync />
</body>`,
  ],
  Wrap: [
    `import { Wrap } from "kriedombu-ui"

<p>
  받는 사람 이메일: <Wrap>{order.email}</Wrap>
</p>`,
  ],
}
