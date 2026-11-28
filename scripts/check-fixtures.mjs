// 목 데이터 점검 — 견본 목 데이터(lib/mock/seed.ts)가 견본 화면의 상태를 모두 내는지, 서버 없이 생성 함수를 불러 센다 (backlog 13 · B40)
//   보일러플레이트의 목(lib/sample/fixtures — 생성기 build.mjs → sample.json · 판정 규칙 lib/mock/service.ts · 계약 enum)은 템플릿 전용이라 지웠다.
//   이 레포의 목은 생성 함수(seed.ts) + 목 서버 상태(store.ts의 처음 상태 · 화면별 응답 screens.ts)이고, 모양은 lib/screens/types.ts가 정한다
//   1. 정해진 식인가 — seed.ts는 돌릴 때마다 같다(파일 머리의 약속): 무작위 · 지금 시각을 쓰지 않고, 같은 생성 함수를 두 번 불러 같은 값
//   2. 무결성 — id 겹침 · 주문 줄의 상품 · 금액 = 줄의 합 · 날짜 글 = 날짜 · 파일 주소 = 주문 번호 · 등록 거절에 쓰는 겹친 코드가 실제 상품 코드
//   3. 모양 값이 모두 나오는가 — types.ts의 합 타입(재고 · 주문 상태 · 신청 상태 · 분류)의 값마다 처음 상태 데이터에 하나 이상
//      (타입에 값을 더하면 데이터도 더해야 화면에서 그 모양을 본다 — 보일러플레이트의 「계약 enum이 모두 나오는가」)
//   4. 이야기 — 화면마다 처음 상태로 보여야 하는 것(새 상품 · 품절 · 적음 · 사진 많음 · 쪽이 둘 이상 · 메모 있음/없음 · 파일 없음 ·
//      빈 값 칸 · 넓은 표 · 긴 글 60자 · 많음)
// 사용: pnpm check:fixtures (서버 없이 돈다 — gate에 들어 있다). 데이터를 바꾸려면 lib/mock/seed.ts의 생성 함수를 고친다
import { readFileSync } from "node:fs"
import { register } from "node:module"

register("./lib/ts-alias.mjs", import.meta.url)

const SEED = "lib/mock/seed.ts"
const STORE = "lib/mock/store.ts"
const TYPES = "lib/screens/types.ts"
const failures = []
const fail = (m) => failures.push(m)
const load = () => import(`../${SEED}?t=${Math.random()}`)

// ── 1. 정해진 식인가 ────────────────────────────────────────
const seedSrc = readFileSync(SEED, "utf8").replace(/\/\/.*$/gm, "")
for (const [re, what] of [
  [/Math\.random\s*\(/, "Math.random()"],
  [/Date\.now\s*\(/, "Date.now()"],
  [/new Date\s*\(\s*\)/, "new Date()"],
  [/crypto\.(?:randomUUID|getRandomValues)/, "crypto 무작위"],
  [/performance\.now\s*\(/, "performance.now()"],
])
  if (re.test(seedSrc))
    fail(
      `${SEED}가 ${what}를 쓴다 — 목 데이터는 돌릴 때마다 같아야 한다(목 리셋 · 시험이 그 값을 믿는다)`
    )

const A = await load()
const B = await load()
/** store.ts의 처음 상태(seed())와 같은 데이터 — 주문 ORDER_COUNT · 사진 셋 · 신청 APPLICATION_COUNT · 의견 다섯 · 겹친 상품 코드 */
const storeSrc = readFileSync(STORE, "utf8")
const photoIdx = JSON.parse(
  storeSrc.match(/photos:\s*(\[[\d,\s]+\])\.map\(photo\)/)?.[1] ?? "null"
)
const commentIdx = JSON.parse(
  storeSrc.match(/comments:\s*(\[[\d,\s]+\])\.map\(comment\)/)?.[1] ?? "null"
)
const codes = [
  ...(storeSrc.match(/codes:\s*new Set\(\[([^\]]*)\]\)/)?.[1] ?? "").matchAll(
    /"([^"]+)"/g
  ),
].map((m) => m[1])
if (!photoIdx || !commentIdx || !codes.length)
  fail(
    `${STORE}의 처음 상태(seed — photos · comments · codes)를 읽지 못했다 — 꼴이 바뀌었는가`
  )
const data = (m) => ({
  products: Array.from({ length: m.PRODUCT_COUNT }, (_, i) => m.product(i)),
  orders: Array.from({ length: m.ORDER_COUNT }, (_, i) => m.order(i)),
  applications: Array.from({ length: m.APPLICATION_COUNT }, (_, i) =>
    m.application(i)
  ),
  comments: (commentIdx ?? []).map(m.comment),
  photos: (photoIdx ?? []).map(m.photo),
  reports: m.reportTables(),
  reportsMany: m.reportTables(40),
  long: [0, 1].map(m.longText),
  doc: m.REVIEW_DOC,
})
const D = data(A)
if (JSON.stringify(D) !== JSON.stringify(data(B)))
  fail(
    "같은 생성 함수를 두 번 불렀는데 값이 다르다 — seed.ts가 정해진 식이 아니다"
  )

// ── 2. 무결성 ───────────────────────────────────────────────
for (const key of [
  "products",
  "orders",
  "applications",
  "comments",
  "photos",
]) {
  const ids = D[key].map((x) => x.id)
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i)
  if (dup.length) fail(`${key} id가 겹친다: ${[...new Set(dup)].join(", ")}`)
  if (!ids.length) fail(`${key}가 비었다`)
}
const productCodes = D.products.map((p) => p.code)
const dupCodes = productCodes.filter((c, i) => productCodes.indexOf(c) !== i)
if (dupCodes.length) fail(`상품 코드가 겹친다: ${dupCodes.join(", ")}`)
// 주문 줄의 상품 이름은 상품 생성 함수의 이름이다(주문 i의 줄 = 상품 i · i+3)
const productName = (i) => A.product(i).name
for (const [i, o] of D.orders.entries()) {
  const names = [productName(i), productName(i + 3)]
  if (o.lines.some((l, k) => l.name !== names[k]))
    fail(`${o.id}: 주문 줄의 상품 이름이 상품 생성 함수와 다르다`)
  const sum = o.lines.reduce((a, l) => a + l.qty * l.price, 0)
  if (o.amount !== sum) fail(`${o.id}: 금액 ${o.amount} ≠ 줄의 합 ${sum}`)
  if (o.dateText !== A.dateText(o.date))
    fail(`${o.id}: 날짜 글 ${o.dateText} ≠ ${A.dateText(o.date)}`)
  if (o.file && !o.file.href.includes(o.id))
    fail(`${o.id}: 파일 주소 ${o.file.href}에 주문 번호가 없다`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(o.date))
    fail(`${o.id}: 날짜 ${o.date}가 ISO 날이 아니다`)
  for (const a of o.activity)
    if (Number.isNaN(Date.parse(a.at)))
      fail(`${o.id}: 활동 시각 ${a.at}를 읽을 수 없다`)
}
for (const ap of D.applications)
  if (ap.dateText !== A.dateText(ap.date))
    fail(`${ap.id}: 날짜 글 ${ap.dateText} ≠ ${A.dateText(ap.date)}`)
// 등록r의 「코드가 겹침」 거절은 store의 codes에서 — 실제 상품 코드여야 견본 목록의 코드를 넣어 거절을 본다
for (const c of codes)
  if (!productCodes.includes(c))
    fail(
      `${STORE} codes의 ${c}가 상품 코드가 아니다 — 등록r의 겹친 코드 거절을 견본 목록의 코드로 볼 수 없다`
    )
for (const t of D.reports) {
  const cols = new Set(t.columns.map((c) => c.id))
  for (const r of t.rows)
    for (const k of Object.keys(r))
      if (!cols.has(k)) fail(`보고서 ${t.id}: 줄의 칸 ${k}가 머리글에 없다`)
}

// ── 3. 모양 값이 모두 나오는가(types.ts의 합 타입) ───────────────
const typesSrc = readFileSync(TYPES, "utf8")
/** export type 이름 = "a" | "b" … 또는 타입 안의 칸: "a" | "b" */
function unionOf(re, label) {
  const m = typesSrc.match(re)
  const values = m ? [...m[1].matchAll(/"([\w-]+)"/g)].map((x) => x[1]) : []
  if (!values.length) fail(`${TYPES}에서 ${label}의 값을 읽지 못했다`)
  return values
}
const NEED = {
  "재고(Stock)": [
    unionOf(/export type Stock =([^\n]+)/, "Stock"),
    D.products.map((p) => p.stock),
  ],
  "분류(Product.category)": [
    unionOf(/category:([^\n]+)/, "Product.category"),
    D.products.map((p) => p.category),
  ],
  "주문 상태(OrderStatus)": [
    unionOf(/export type OrderStatus =([^\n]+)/, "OrderStatus"),
    D.orders.map((o) => o.status),
  ],
  "신청 상태(Application.status)": [
    unionOf(
      /export type Application = \{[^}]*?status:([^\n]+)/,
      "Application.status"
    ),
    D.applications.map((a) => a.status),
  ],
}
for (const [name, [need, got]] of Object.entries(NEED)) {
  const miss = need.filter((v) => !got.includes(v))
  if (miss.length)
    fail(
      `${name} 값이 처음 데이터에 안 나온다(타입에는 있음): ${miss.join(", ")}`
    )
}

// ── 4. 이야기 ───────────────────────────────────────────────
const PAGE_PRODUCTS = 12 // listProducts 기본 쪽 크기(lib/mock/screens.ts)
const PAGE_ORDERS = 10 // listOrders 기본 쪽 크기
const stories = {
  "화면1 — 새 상품이 있다": D.products.some((p) => p.isNew),
  "화면1 — 새 상품이 아닌 것도 있다": D.products.some((p) => !p.isNew),
  "화면1 — 상품이 한 쪽을 넘는다(넘김)": D.products.length > PAGE_PRODUCTS,
  "화면3 — 사진이 많은 상품(갤러리 넘김)": D.products.some((p) => p.photos > 4),
  "화면3 — 사진이 적은 상품": D.products.some((p) => p.photos <= 4),
  "화면2 — 주문이 한 쪽을 넘는다(넘김)": D.orders.length > PAGE_ORDERS,
  "상세r — 메모 있는 주문 · 없는 주문":
    D.orders.some((o) => o.memo) && D.orders.some((o) => !o.memo),
  "상세r — 파일 없는 주문 · 있는 주문":
    D.orders.some((o) => !o.file) && D.orders.some((o) => o.file),
  "3A — 메모 있는 신청 · 없는 신청":
    D.applications.some((a) => a.memo) && D.applications.some((a) => !a.memo),
  "1B — 의견이 있다": D.comments.length > 0 && D.doc.length > 0,
  "등록r — 사진이 있다(대표 · 순서 바꿈)": D.photos.length >= 2,
  "5A — 빈 값 칸이 있는 표(환불 없음)": D.reports.some((t) =>
    t.rows.some((r) => Object.values(r).some((v) => v === ""))
  ),
  "5A — 넓은 표(칸 열 넘게)": D.reports.some((t) => t.columns.length > 10),
  "5A — 많음 상태의 표는 줄이 는다": D.reportsMany.some(
    (t) => t.rows.length >= 40
  ),
  "긴 문자열 — 한글 60자 · 영문 한 낱말 60자":
    D.long.every((s) => [...s].length >= 60) &&
    D.long.some((s) => /[가-힣]/.test(s)) &&
    D.long.some((s) => /^[A-Za-z]+$/.test(s)),
  "많음 — 천 건 넘게": A.MANY >= 1000,
}
for (const [name, ok] of Object.entries(stories))
  if (!ok) fail(`이야기가 없다: ${name}`)

// ── 출력 ───────────────────────────────────────────────────
const count = (name) => {
  const [need, got] = NEED[name]
  return `${need.filter((v) => got.includes(v)).length}/${need.length}`
}
if (failures.length) {
  console.error(
    `목 데이터 점검 실패 ${failures.length}건\n- ${failures.join("\n- ")}`
  )
  process.exit(1)
}
console.log(
  `목 데이터 점검 통과 — 정해진 식(두 번 같음) · 상품 ${D.products.length} · 주문 ${D.orders.length} · 신청 ${D.applications.length} · 의견 ${D.comments.length} · 사진 ${D.photos.length} · ${Object.keys(
    NEED
  )
    .map((n) => `${n.split("(")[0]} ${count(n)}`)
    .join(" · ")} · 이야기 ${Object.keys(stories).length}`
)
