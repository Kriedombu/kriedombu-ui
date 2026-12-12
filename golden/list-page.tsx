// 예제 페이지 · 목록 템플릿 ListPage(D10 ⑤) — 같은 종류의 객체 여럿을 찾고 고르는 화면(상품 목록). 셸은 SiteFrame(site-frame.tsx)
// 영역: 필터 칸(filter) → 머리(header) → 본문. 너비 · 간격은 템플릿과 배치 컴포넌트의 열거형만 — className · 임의 너비가 없다
// 필터는 링크(주소)라 자바스크립트 없이도 되고, 좁은 너비에서는 ListPageFilterToggle 안의 FilterDrawer가 같은 묶음을 연다
import {
  CardGrid,
  FilterDrawer,
  FilterPanel,
  ListPage,
  ListPageFilterToggle,
  Pagination,
  Price,
  ProductCard,
  Stack,
  StatusBadge,
  type FilterPanelGroup,
} from "kriedombu-ui"

const PATH = "/golden/list-page"

const PRODUCTS = [
  { id: "p01", name: "택배 박스 3호", price: "1,200원", note: "10개 묶음" },
  { id: "p02", name: "에어캡 롤 50m", price: "18,000원", note: "너비 50cm" },
  { id: "p03", name: "OPP 테이프 6개", price: "7,800원", note: "투명" },
  { id: "p04", name: "완충 봉투 100매", price: "24,000원", note: "중형" },
  { id: "p05", name: "송장 출력 용지", price: "15,500원", note: "1,000매" },
  { id: "p06", name: "택배 박스 5호", price: "1,900원", note: "10개 묶음" },
] as const

const GROUPS: FilterPanelGroup[] = [
  {
    title: "분류",
    items: [
      { label: "전체", href: PATH, isCurrent: true, count: 6 },
      { label: "박스", href: `${PATH}?cat=box`, count: 2 },
      { label: "완충재", href: `${PATH}?cat=cushion`, count: 2 },
      { label: "테이프 · 용지", href: `${PATH}?cat=tape`, count: 2 },
    ],
  },
]

export default function ProductsPage() {
  return (
    <ListPage
      header={{ title: "상품", meta: "전체 6개" }}
      filter={{ label: "필터", children: <FilterPanel groups={GROUPS} /> }}
    >
      <Stack gap="section">
        <ListPageFilterToggle>
          <FilterDrawer label="필터" resetHref={PATH}>
            <FilterPanel groups={GROUPS} headingLevel={3} />
          </FilterDrawer>
        </ListPageFilterToggle>
        <CardGrid aria-label="상품 목록" photoRatio="1:1">
          {PRODUCTS.map((p) => (
            <ProductCard
              key={p.id}
              href={`${PATH}?id=${p.id}`}
              name={p.name}
              photo={{ src: null }}
              description={p.note}
              badges={
                p.id === "p02" ? (
                  <StatusBadge tone="warning">재고 적음</StatusBadge>
                ) : undefined
              }
              price={<Price value={p.price} />}
            />
          ))}
        </CardGrid>
        <Pagination page={1} size={6} total={6} path={PATH} unit="개" />
      </Stack>
    </ListPage>
  )
}
