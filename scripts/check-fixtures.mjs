// 목 데이터 점검 — 데모 목 데이터(lib/mock/seed.ts)가 샘플 화면의 상태를 모두 내는지, 서버 없이 생성 함수를 호출해 센다 (backlog 13 · B40)
//   보일러플레이트의 목(lib/sample/fixtures — 생성기 build.mjs → sample.json · 판정 규칙 lib/mock/service.ts · 계약 enum)은 템플릿 전용이라 지웠다.
//   이 레포의 데모 데이터는 정적 값을 만드는 생성 함수(seed.ts)이고, 모양은 lib/screens/types.ts가 정한다(결정 97 — HTTP 목 API · 목 서버 상태는 뺐다)
//   1. 정해진 식인가 — seed.ts는 돌릴 때마다 같다(파일 머리의 약속): 무작위 · 지금 시각을 쓰지 않고, 같은 생성 함수를 두 번 호출해 같은 값
//   2. 무결성 — id 겹침 · 상품 코드 겹침 · 주문 줄의 상품 · 금액 = 줄의 합 · 날짜 글 = 날짜 · 파일 주소 = 주문 번호 · 보고서 칸
//      (결정 97로 뺌: 등록r 제출의 「겹친 코드」 거절에 쓰던 store.ts codes가 실제 상품 코드인가 — 제출 흐름)
//   3. 모양 값이 모두 나오는가 — types.ts의 합 타입(재고 · 주문 상태 · 신청 상태 · 분류)의 값마다 처음 상태 데이터에 하나 이상
//      (타입에 값을 더하면 데이터도 더해야 화면에서 그 모양을 본다 — 보일러플레이트의 「계약 enum이 모두 나오는가」)
//   4. 이야기 — 화면마다 처음 상태로 보여야 하는 것(새 상품 · 품절 · 적음 · 사진 많음 · 페이지가 둘 이상 · 메모 있음/없음 · 파일 없음 ·
//      빈 값 셀 · 넓은 표 · 긴 글 60자 · 많음)
//   5. 복사본(이월 C-026 ① 「목 · 연결층은 상태 참조를 내보내지 않는다」) — 상태를 가진 조회(getOrder · store.ts)의 결과를 받은 쪽이 고쳐도
//      다음 조회가 같고, 명령(runCommand)의 결과가 처리기가 쥔 값과 따로다(run.ts structuredClone · store.ts clone).
//   (D1 ①로 뺌: 6절 같은 키 · 먼저 바뀜 — 판정 표 attempt-key/동4 · 동5 · 동6. 같은 키 재생 · 422 KEY_REUSED · 처리 중 같은 키 · 409 CHANGED는
//    앱의 서버가 맡는 일이라 데모 데이터(run.ts · screens.ts)에서 제거했다 — 컴포넌트 페이지 같은 키는 판정 표 attempt-key/동1-3 · 시1)
// 사용: pnpm check:fixtures (서버 없이 돈다 — gate에 들어 있다). 데이터를 바꾸려면 lib/mock/seed.ts의 생성 함수를 고친다
import { readFileSync } from "node:fs"
import { register } from "node:module"

register("./lib/ts-alias.mjs", import.meta.url)

const SEED = "lib/mock/seed.ts"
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
      `${SEED}가 ${what}를 쓴다 — 목 데이터는 돌릴 때마다 같아야 한다(목 리셋 · 테스트가 그 값을 믿는다)`
    )

const A = await load()
const B = await load()
// 의견 · 사진은 생성 함수가 번호마다 만든다 — 화면이 쓰는 앞 몇 개(의견 다섯 · 사진 셋)를 검사한다
// 목 서버의 처음 상태(store.ts)와 등록r의 「겹친 코드」 거절(제출 흐름)은 결정 97로 뺐다 — HTTP 목 API · 목 리셋을 데모 앱에서 뺐다
const COMMENTS = 5
const PHOTOS = 3
const data = (m) => ({
  products: Array.from({ length: m.PRODUCT_COUNT }, (_, i) => m.product(i)),
  orders: Array.from({ length: m.ORDER_COUNT }, (_, i) => m.order(i)),
  applications: Array.from({ length: m.APPLICATION_COUNT }, (_, i) =>
    m.application(i)
  ),
  comments: Array.from({ length: COMMENTS }, (_, i) => m.comment(i)),
  photos: Array.from({ length: PHOTOS }, (_, i) => m.photo(i)),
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
    fail(`${o.id}: 주문 항목의 상품 이름이 상품 생성 함수와 다르다`)
  const sum = o.lines.reduce((a, l) => a + l.qty * l.price, 0)
  if (o.amount !== sum) fail(`${o.id}: 금액 ${o.amount} ≠ 항목의 합 ${sum}`)
  // 거래명세서는 그 주문의 것 — 이름 · 받는 파일 이름(결정 97 뒤 data URI로 내려줌 — 05)에 주문 번호(숫자)가 든다
  const no = o.id.replace(/^\D+/, "")
  if (o.file && !(o.file.href.includes(no) && o.file.name.includes(no)))
    fail(
      `${o.id}: 파일(${o.file.name} · ${o.file.href})에 주문 번호 ${no}가 없다`
    )
  if (!/^\d{4}-\d{2}-\d{2}$/.test(o.date))
    fail(`${o.id}: 날짜 ${o.date}가 ISO 날짜가 아니다`)
  for (const a of o.activity)
    if (Number.isNaN(Date.parse(a.at)))
      fail(`${o.id}: 활동 시각 ${a.at}를 읽을 수 없다`)
}
// 날짜 글은 목에 두지 않는다 — 화면이 패키지 dateText로 만든다(결정 161 ④). 목은 ISO 날만
for (const ap of D.applications)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ap.date))
    fail(`${ap.id}: 날짜 ${ap.date}가 ISO 날짜가 아니다`)
for (const c of D.comments)
  if (Number.isNaN(Date.parse(c.at)))
    fail(`${c.id}: 의견 시각 ${c.at}를 읽을 수 없다`)
for (const t of D.reports) {
  const cols = new Set(t.columns.map((c) => c.id))
  for (const r of t.rows)
    for (const k of Object.keys(r))
      if (!cols.has(k)) fail(`보고서 ${t.id}: 행의 셀 ${k}가 헤더에 없다`)
}

// ── 3. 모양 값이 모두 나오는가(types.ts의 합 타입) ───────────────
const typesSrc = readFileSync(TYPES, "utf8")
/** export type 이름 = "a" | "b" … 또는 타입 안의 필드: "a" | "b" */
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
const PAGE_PRODUCTS = 12 // listProducts 기본 페이지 크기(lib/mock/screens.ts)
const PAGE_ORDERS = 10 // listOrders 기본 페이지 크기
const stories = {
  "화면1 — 새 상품이 있다": D.products.some((p) => p.isNew),
  "화면1 — 새 상품이 아닌 것도 있다": D.products.some((p) => !p.isNew),
  "화면1 — 상품이 한 페이지를 넘는다(페이지네이션)":
    D.products.length > PAGE_PRODUCTS,
  "화면3 — 사진이 많은 상품(갤러리 넘김)": D.products.some((p) => p.photos > 4),
  "화면3 — 사진이 적은 상품": D.products.some((p) => p.photos <= 4),
  "화면2 — 주문이 한 페이지를 넘는다(페이지네이션)":
    D.orders.length > PAGE_ORDERS,
  "상세r — 메모 있는 주문 · 없는 주문":
    D.orders.some((o) => o.memo) && D.orders.some((o) => !o.memo),
  "상세r — 파일 없는 주문 · 있는 주문":
    D.orders.some((o) => !o.file) && D.orders.some((o) => o.file),
  "3A — 메모 있는 신청 · 없는 신청":
    D.applications.some((a) => a.memo) && D.applications.some((a) => !a.memo),
  "1B — 의견이 있다": D.comments.length > 0 && D.doc.length > 0,
  "등록r — 사진이 있다(대표 · 순서 바꿈)": D.photos.length >= 2,
  "5A — 빈 값 셀이 있는 표(환불 없음)": D.reports.some((t) =>
    t.rows.some((r) => Object.values(r).some((v) => v === ""))
  ),
  "5A — 넓은 표(열 10개 넘게)": D.reports.some((t) => t.columns.length > 10),
  "5A — 많음 상태의 표는 행이 는다": D.reportsMany.some(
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

// ── 5. 복사본(C-026 ①) ─────────────────────────────────────
{
  const S = await import("../lib/mock/store.ts")
  const M = await import("../lib/mock/screens.ts")
  const R = await import("../lib/mock/run.ts")
  const id = S.store().db.orders[0].id
  const ctx = {
    params: { id },
    state: null,
    user: null,
    query: new URLSearchParams(),
    body: undefined,
  }
  const a = M.getOrder(ctx)
  const n = a.body.activity.length
  a.body.memo = "받은 쪽이 고친 값"
  a.body.activity.length = 0
  const b = M.getOrder(ctx)
  if (b.body.memo === "받은 쪽이 고친 값" || b.body.activity.length !== n || !n)
    fail("복사본(C-026 ①) — 조회 결과를 고치자 목의 상태가 바뀌었다(getOrder)")
  const held = { n: 1, list: [1] }
  const fn = () => ({ status: 200, ok: true, body: held })
  const who = { state: null, user: S.userFor(true, "admin", null, false) }
  const r1 = await R.runCommand(fn, { x: 1 }, who)
  r1.body.list.push(9)
  if (r1.body === held || held.list.length !== 1)
    fail(
      "복사본(C-026 ①) — 명령 결과가 처리기의 값을 그대로 내보낸다(runCommand)"
    )
}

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
    .join(
      " · "
    )} · 이야기 ${Object.keys(stories).length} · 복사본(C-026 ①) 조회 · 명령`
)
