// 목 데이터 점검 — 견본 목 데이터(lib/mock/seed.ts)가 견본 화면의 상태를 모두 내는지, 서버 없이 생성 함수를 불러 센다 (backlog 13 · B40)
//   보일러플레이트의 목(lib/sample/fixtures — 생성기 build.mjs → sample.json · 판정 규칙 lib/mock/service.ts · 계약 enum)은 템플릿 전용이라 지웠다.
//   이 레포의 견본 데이터는 정적 값을 만드는 생성 함수(seed.ts)이고, 모양은 lib/screens/types.ts가 정한다(결정 97 — HTTP 목 API · 목 서버 상태는 뺐다)
//   1. 정해진 식인가 — seed.ts는 돌릴 때마다 같다(파일 머리의 약속): 무작위 · 지금 시각을 쓰지 않고, 같은 생성 함수를 두 번 불러 같은 값
//   2. 무결성 — id 겹침 · 상품 코드 겹침 · 주문 줄의 상품 · 금액 = 줄의 합 · 날짜 글 = 날짜 · 파일 주소 = 주문 번호 · 보고서 칸
//      (결정 97로 뺌: 등록r 제출의 「겹친 코드」 거절에 쓰던 store.ts codes가 실제 상품 코드인가 — 제출 흐름)
//   3. 모양 값이 모두 나오는가 — types.ts의 합 타입(재고 · 주문 상태 · 신청 상태 · 분류)의 값마다 처음 상태 데이터에 하나 이상
//      (타입에 값을 더하면 데이터도 더해야 화면에서 그 모양을 본다 — 보일러플레이트의 「계약 enum이 모두 나오는가」)
//   4. 이야기 — 화면마다 처음 상태로 보여야 하는 것(새 상품 · 품절 · 적음 · 사진 많음 · 쪽이 둘 이상 · 메모 있음/없음 · 파일 없음 ·
//      빈 값 칸 · 넓은 표 · 긴 글 60자 · 많음)
//   5. 복사본(이월 C-026 ① 「목 · 연결층은 상태 참조를 내보내지 않는다」) — 상태를 가진 조회(getOrder · store.ts)의 결과를 받은 쪽이 고쳐도
//      다음 조회가 같고, 명령(runCommand)의 결과와 같은 키로 되돌려준 결과가 처리기가 쥔 값 · 앞 결과와 따로다(run.ts asSaved · store.ts clone).
//   6. 같은 키 · 먼저 바뀜(판정 표 attempt-key/동4 · 동5 · 동6 · C-026 ②) — 결정 97이 뺀 것은 HTTP 목 API이고 run.ts의 같은 키 처리 ·
//      screens.ts의 판(version) 409는 같은 실행 안에 남아 있어 그대로 잰다(05 끝 [권고] 「판정 표 attempt-key/동4-6 되살림」).
//      동4 끊긴 뒤 같은 키 · 같은 내용 → 처음 결과 · 효과 한 번(저장 · 삭제 · 순서 바꾸기), 다른 내용 → 422 KEY_REUSED, 처리 중 같은 키 → 같은 결과,
//         강제 error → 500 · 키를 남기지 않음 → 같은 키로 다시 보내면 처리됨
//      동5 처리된 키는 다른 명령으로 상태가 바뀐 뒤에도 앞 결과 그대로 · 새 상태로 다시 쓰지 않음(사진 · 설정)
//      동6 같은 판을 읽은 둘 가운데 뒤에 저장한 쪽 → 409 CHANGED · 상태는 앞 저장 그대로(changed()를 부르는 처리기 일곱 모두)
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
      `${SEED}가 ${what}를 쓴다 — 목 데이터는 돌릴 때마다 같아야 한다(목 리셋 · 시험이 그 값을 믿는다)`
    )

const A = await load()
const B = await load()
// 의견 · 사진은 생성 함수가 번호마다 만든다 — 화면이 쓰는 앞 몇 개(의견 다섯 · 사진 셋)를 잰다
// 목 서버의 처음 상태(store.ts)와 등록r의 「겹친 코드」 거절(제출 흐름)은 결정 97로 뺐다 — HTTP 목 API · 목 리셋을 견본 앱에서 뺐다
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
    fail(`${o.id}: 주문 줄의 상품 이름이 상품 생성 함수와 다르다`)
  const sum = o.lines.reduce((a, l) => a + l.qty * l.price, 0)
  if (o.amount !== sum) fail(`${o.id}: 금액 ${o.amount} ≠ 줄의 합 ${sum}`)
  if (o.dateText !== A.dateText(o.date))
    fail(`${o.id}: 날짜 글 ${o.dateText} ≠ ${A.dateText(o.date)}`)
  // 거래명세서는 그 주문의 것 — 이름 · 받는 파일 이름(결정 97 뒤 data URI로 내려줌 — 05)에 주문 번호(숫자)가 든다
  const no = o.id.replace(/^\D+/, "")
  if (o.file && !(o.file.href.includes(no) && o.file.name.includes(no)))
    fail(
      `${o.id}: 파일(${o.file.name} · ${o.file.href})에 주문 번호 ${no}가 없다`
    )
  if (!/^\d{4}-\d{2}-\d{2}$/.test(o.date))
    fail(`${o.id}: 날짜 ${o.date}가 ISO 날이 아니다`)
  for (const a of o.activity)
    if (Number.isNaN(Date.parse(a.at)))
      fail(`${o.id}: 활동 시각 ${a.at}를 읽을 수 없다`)
}
for (const ap of D.applications)
  if (ap.dateText !== A.dateText(ap.date))
    fail(`${ap.id}: 날짜 글 ${ap.dateText} ≠ ${A.dateText(ap.date)}`)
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
  const r1 = await R.runCommand(fn, "copy-check", { x: 1 }, "copy-key", who)
  held.n = 2
  r1.body.list.push(9)
  const r2 = await R.runCommand(fn, "copy-check", { x: 1 }, "copy-key", who)
  if (r1.body === held || r2.body.n !== 1 || r2.body.list.length !== 1)
    fail(
      "복사본(C-026 ①) — 명령 결과가 처리기의 값이나 앞 결과를 그대로 내보낸다(runCommand)"
    )
}

// ── 6. 같은 키 · 먼저 바뀜(판정 표 attempt-key/동4 · 동5 · 동6 · C-026 ②) ──────
// 견본 화면이 부르는 그대로(app/(sample)/_sample/client-api.ts — 이름 · 관리자 · 처리기) runCommand를 바로 부른다. 목은 바꾸지 않고 잰다
const sixth = { 동4: 0, 동5: 0, 동6: 0 }
{
  const S = await import("../lib/mock/store.ts")
  const M = await import("../lib/mock/screens.ts")
  const R = await import("../lib/mock/run.ts")
  // 5절이 만든 상태를 버리고 처음 값(seed)에서 — 시험 쪽에서만 지운다(목 리셋을 되살리지 않음)
  delete globalThis.__kuiMock
  const db = () => S.store().db
  const idem = () => S.store().idem
  const ADMIN = { admin: true }
  const admin = S.userFor(true, "admin", null, false)
  const send = (fn, name, body, key, { state = null, params = {} } = {}) =>
    R.runCommand(fn, name, body, key, { state, user: admin, params }, ADMIN)
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
  const check = (row, ok, m) => {
    sixth[row]++
    if (!ok) fail(`같은 키 · 먼저 바뀜(${row}) — ${m}`)
  }
  const photos = () => ({
    n: db().photos.length,
    v: db().photosVersion,
    ids: db()
      .photos.map((p) => p.id)
      .join(","),
    cover: db().photosCover,
  })

  // 동4 — 끊긴 뒤 재전송: 처음 답을 받지 못했다고 치고 같은 키 · 같은 내용으로 다시. 저장 · 삭제 · 순서 바꾸기 셋
  const ops = [
    {
      what: "저장(사진 올림)",
      fn: M.uploadPhoto,
      name: "/admin/photos",
      body: () => ({ name: "끊김.png" }),
      effect: (a, b) => b.n === a.n + 1 && b.v === a.v + 1,
    },
    {
      what: "삭제(사진 지움)",
      fn: M.deletePhoto,
      name: `/admin/photos/${db().photos[0].id}/delete`,
      params: { id: db().photos[0].id },
      body: () => ({ version: db().photosVersion }),
      effect: (a, b) => b.n === a.n - 1 && b.v === a.v + 1,
    },
    {
      what: "순서 바꾸기",
      fn: M.arrangePhotos,
      name: "/admin/photos/arrange",
      body: () => ({
        order: db()
          .photos.map((p) => p.id)
          .reverse(),
        cover: db().photos.at(-1).id,
        version: db().photosVersion,
      }),
      effect: (a, b) =>
        b.v === a.v + 1 && b.ids === a.ids.split(",").reverse().join(","),
    },
  ]
  for (const [i, op] of ops.entries()) {
    const key = `retry-${i}`
    const body = op.body()
    const at = { params: op.params }
    const before = photos()
    const r1 = await send(op.fn, op.name, body, key, at)
    const after = photos()
    check("동4", r1.ok, `${op.what} 처음 보냄이 실패(${r1.status})`)
    check("동4", op.effect(before, after), `${op.what} 처음 보냄의 효과가 없다`)
    const r2 = await send(op.fn, op.name, body, key, at)
    check(
      "동4",
      r2.status === r1.status && same(r2.body, r1.body),
      `${op.what} 끊긴 뒤 같은 키 · 같은 내용 — 처음 결과(${r1.status})가 아니라 ${r2.status}${r2.status === r1.status ? " · 본문 다름(다시 처리함)" : ""}`
    )
    check(
      "동4",
      same(photos(), after),
      `${op.what} 끊긴 뒤 같은 키로 다시 보내자 효과가 한 번 더(사진 ${after.n} → ${photos().n} · 판 ${after.v} → ${photos().v})`
    )
    const r3 = await send(op.fn, op.name, { ...body, more: 1 }, key, at)
    check(
      "동4",
      r3.status === 422 &&
        r3.body.code === "KEY_REUSED" &&
        same(photos(), after),
      `${op.what} 같은 키 · 다른 내용 — 422 KEY_REUSED가 아니라 ${r3.status} ${r3.body?.code}`
    )
  }
  // 처리 중에 같은 키 — 앞 처리를 기다려 같은 결과 · 효과 하나
  {
    const before = photos()
    const body = { name: "처리 중.png" }
    const [a, b] = await Promise.all([
      send(M.uploadPhoto, "/admin/photos", body, "pending-1"),
      send(M.uploadPhoto, "/admin/photos", body, "pending-1"),
    ])
    check(
      "동4",
      a.ok && a.status === b.status && same(a.body, b.body),
      `처리 중 같은 키 — 두 결과가 다르다(${a.status} · ${b.status})`
    )
    check(
      "동4",
      photos().n === before.n + 1 && photos().v === before.v + 1,
      `처리 중 같은 키 — 효과가 ${photos().n - before.n}번`
    )
  }
  // 강제 error — 처리하지 않고 키도 남기지 않음 → 같은 키로 다시 보내면 처리된다
  {
    const before = photos()
    const body = { name: "오류 뒤.png" }
    const e = await send(M.uploadPhoto, "/admin/photos", body, "error-1", {
      state: "error",
    })
    check(
      "동4",
      e.status === 500 && same(photos(), before) && !idem().has("error-1"),
      `강제 error — 500 · 효과 없음 · 키 남기지 않음이 아니다(${e.status} · 사진 ${before.n} → ${photos().n} · 키 ${idem().has("error-1") ? "남음" : "없음"})`
    )
    const r = await send(M.uploadPhoto, "/admin/photos", body, "error-1")
    check(
      "동4",
      r.ok && photos().n === before.n + 1,
      `강제 error 뒤 같은 키 — 처리되지 않았다(${r.status} ${r.body?.code ?? ""})`
    )
  }

  // 동5 — 상태가 바뀐 뒤 같은 키(C-026 ②): 다른 명령이 상태를 바꾼 뒤 앞 키로 다시 보내면 앞 결과 그대로 · 새 상태로 다시 쓰지 않음
  {
    const body = {
      order: db()
        .photos.map((p) => p.id)
        .reverse(),
      cover: db().photos[0].id,
      version: db().photosVersion,
    }
    const r1 = await send(
      M.arrangePhotos,
      "/admin/photos/arrange",
      body,
      "s5-a"
    )
    check("동5", r1.ok, `사진 순서 바꾸기 처음 보냄이 실패(${r1.status})`)
    const id = db().photos[0].id
    const d = await send(
      M.deletePhoto,
      `/admin/photos/${id}/delete`,
      { version: db().photosVersion },
      "s5-b",
      { params: { id } }
    )
    check("동5", d.ok, `상태를 바꾸는 다른 명령(사진 지움)이 실패(${d.status})`)
    const changedState = photos()
    const r2 = await send(
      M.arrangePhotos,
      "/admin/photos/arrange",
      body,
      "s5-a"
    )
    check(
      "동5",
      r2.status === r1.status && same(r2.body, r1.body),
      `사진 — 상태가 바뀐 뒤 같은 키가 앞 결과(${r1.status} · 판 ${r1.body?.version})가 아니라 ${r2.status} · 판 ${r2.body?.version}`
    )
    check(
      "동5",
      same(photos(), changedState),
      "사진 — 상태가 바뀐 뒤 같은 키가 새 상태를 다시 썼다"
    )
  }
  {
    const v = db().settings.version
    const values = { name: "앞 담당자", phone: "010-1111-2222" }
    const name = "/admin/settings/manager"
    const at = { params: { section: "manager" } }
    const r1 = await send(
      M.saveSettings,
      name,
      { values, version: v },
      "s5-c",
      at
    )
    const r = await send(
      M.saveSettings,
      name,
      { values: { name: "뒤 담당자", phone: "" }, version: v + 1 },
      "s5-d",
      at
    )
    check(
      "동5",
      r1.ok && r.ok,
      `설정 저장 두 번이 실패(${r1.status} · ${r.status})`
    )
    const r2 = await send(
      M.saveSettings,
      name,
      { values, version: v },
      "s5-c",
      at
    )
    check(
      "동5",
      r2.status === r1.status && same(r2.body, r1.body),
      `설정 — 상태가 바뀐 뒤 같은 키가 앞 결과(이름 ${r1.body?.manager?.name})가 아니라 ${r2.status} · ${r2.body?.manager?.name ?? r2.body?.code}`
    )
    check(
      "동5",
      db().settings.manager.name === "뒤 담당자" &&
        db().settings.version === v + 2,
      `설정 — 상태가 바뀐 뒤 같은 키가 새 상태를 다시 썼다(이름 ${db().settings.manager.name} · 판 ${db().settings.version})`
    )
  }

  // 동6 — 먼저 바뀜: 같은 판을 읽은 둘 가운데 먼저 저장한 쪽이 판을 올리면 뒤에 저장한 쪽은 409 CHANGED · 상태는 앞 저장 그대로
  // changed()를 부르는 처리기 일곱(lib/mock/screens.ts) — 주문 승인 · 주문 메모 · 사진 지움 · 사진 순서 · 설정 · 신청 · 점수
  const o = db().orders.find((x) => x.status === "waiting") ?? db().orders[0]
  const ap = db().applications[0]
  const pid = db().photos[0].id
  const cases = [
    {
      what: "주문 메모 → 주문 승인",
      first: [
        M.saveOrderMemo,
        `/admin/orders/${o.id}/memo`,
        { memo: "먼저", phone: "" },
        { id: o.id },
      ],
      late: [M.approveOrder, `/admin/orders/${o.id}/approve`, {}, { id: o.id }],
      ver: () => o.version,
      look: () => JSON.stringify([o.status, o.memo, o.version]),
    },
    {
      what: "주문 메모 → 주문 메모",
      first: [
        M.saveOrderMemo,
        `/admin/orders/${o.id}/memo`,
        { memo: "먼저 2", phone: "" },
        { id: o.id },
      ],
      late: [
        M.saveOrderMemo,
        `/admin/orders/${o.id}/memo`,
        { memo: "늦게", phone: "" },
        { id: o.id },
      ],
      ver: () => o.version,
      look: () => JSON.stringify([o.status, o.memo, o.version]),
    },
    {
      what: "사진 순서 → 사진 지움",
      first: [
        M.arrangePhotos,
        "/admin/photos/arrange",
        () => ({ order: db().photos.map((p) => p.id), cover: null }),
        {},
      ],
      late: [M.deletePhoto, `/admin/photos/${pid}/delete`, {}, { id: pid }],
      ver: () => db().photosVersion,
      look: () => JSON.stringify(photos()),
    },
    {
      what: "사진 지움 → 사진 순서",
      first: [M.deletePhoto, `/admin/photos/${pid}/delete`, {}, { id: pid }],
      late: [
        M.arrangePhotos,
        "/admin/photos/arrange",
        () => ({ order: db().photos.map((p) => p.id), cover: null }),
        {},
      ],
      ver: () => db().photosVersion,
      look: () => JSON.stringify(photos()),
    },
    {
      what: "설정 담당자 → 설정 회사",
      first: [
        M.saveSettings,
        "/admin/settings/manager",
        { values: { name: "먼저 담당자", phone: "" } },
        { section: "manager" },
      ],
      late: [
        M.saveSettings,
        "/admin/settings/company",
        { values: { name: "늦은 회사", bizNo: "123-45-67890" } },
        { section: "company" },
      ],
      ver: () => db().settings.version,
      look: () => JSON.stringify(db().settings),
    },
    {
      what: "신청 → 신청",
      first: [
        M.saveApplication,
        `/admin/applications/${ap.id}`,
        { status: "done", memo: "먼저", people: "3" },
        { id: ap.id },
      ],
      late: [
        M.saveApplication,
        `/admin/applications/${ap.id}`,
        { status: "new", memo: "늦게", people: "9" },
        { id: ap.id },
      ],
      ver: () => ap.version,
      look: () => JSON.stringify(ap),
    },
    {
      what: "점수 → 점수",
      first: [
        M.saveScore,
        "/admin/reviews/1/score",
        { value: 4, note: "먼저" },
        {},
      ],
      late: [
        M.saveScore,
        "/admin/reviews/1/score",
        { value: 1, note: "늦게" },
        {},
      ],
      ver: () => db().review.version,
      look: () => JSON.stringify(db().review),
    },
  ]
  const one = async (c, i) => {
    const v = c.ver()
    const bodyOf = ([, , b], ver) => ({
      ...(typeof b === "function" ? b() : b),
      version: ver,
    })
    const [ff, fname, , fparams] = c.first
    const [lf, lname, , lparams] = c.late
    const late = bodyOf(c.late, v) // 뒤에 저장할 쪽이 먼저 판 v를 읽어 둔다
    const r1 = await send(ff, fname, bodyOf(c.first, v), `s6-${i}-a`, {
      params: fparams,
    })
    check(
      "동6",
      r1.ok && c.ver() === v + 1,
      `${c.what} — 먼저 저장이 실패(${r1.status} ${r1.body?.code ?? ""})`
    )
    const kept = c.look()
    const r2 = await send(lf, lname, late, `s6-${i}-b`, { params: lparams })
    check(
      "동6",
      r2.status === 409 && r2.body.code === "CHANGED",
      `${c.what} — 먼저 바뀐 줄을 저장했는데 409 CHANGED가 아니라 ${r2.status} ${r2.body?.code ?? ""}`
    )
    check("동6", c.look() === kept, `${c.what} — 409인데 상태가 바뀌었다`)
  }
  // 대상이 다른 줄끼리는 함께 돈다(명령마다 늦춤 0.6초) — 같은 대상(주문 · 사진)은 차례로
  const chains = Object.groupBy(
    cases.map((c, i) => [c, i]),
    ([c]) => c.what.split(" ")[0]
  )
  await Promise.all(
    Object.values(chains).map(async (list) => {
      for (const [c, i] of list) await one(c, i)
    })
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
    )} · 이야기 ${Object.keys(stories).length} · 복사본(C-026 ①) 조회 · 명령 · 같은 키 · 먼저 바뀜(6절) 동4 ${sixth.동4} · 동5 ${sixth.동5} · 동6 ${sixth.동6}`
)
