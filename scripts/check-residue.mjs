// 잔재 검사 — 납품물에 템플릿 · 데모 · 옛 UI의 흔적이 남지 않게 한다 (backlog 6 · B23)
// 모드는 package.json의 name으로 정한다:
//   템플릿(이 레포, name이 fullstack-boilerplate-user-web) — 안 쓰는 의존성 · 옛 UI(shadcn · Base UI) 흔적 · 무시 파일 끝 줄바꿈 ·
//     컴포넌트 안쪽 슬롯을 바깥에서 오버라이드하는 선택자(backlog 28)
//   사용하는 앱(파생 레포, name을 바꾼 뒤) — 위 넷 + 자리 표시자 값 · 데모(/kit)을 가리키는 메뉴 · 자리 표시자 첫 화면 · 데모 데이터 · backlog ·
//     create-next-app 기본 파비콘 · problem type의 자리 표시자 주소(example.com/problems/)가 남았는지
//   두 모드 모두 — 샘플 화면 레지스트리(app/(sample)/_sample/registry.ts)과 샘플 화면 파일 · 테스트 · 셸(80 · 81 · 82)이 맞는지
//     (보일러플레이트의 프리셋 레지스트리 검사를 바꿔 남김 — W1-첫일 5절 5) ·
//     사용하는 앱에 남는 코드(components · lib/presets · 셸 레이아웃)가 템플릿 전용(데모 · 프리셋 데모)을 import하지 않는지(backlog 31 · B38)
// 사용: pnpm check:residue (gate에 들어 있다)
import { createHash } from "node:crypto"
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs"
import path from "node:path"

import { TEMPLATE_ONLY } from "./lib/template-only.mjs"
import { relPath } from "../bin/platform.mjs"

const pkg = JSON.parse(readFileSync("package.json", "utf8"))
const TEMPLATE = pkg.name === "fullstack-boilerplate-user-web"
const failures = []

const walk = (dir) =>
  existsSync(dir)
    ? readdirSync(dir).flatMap((n) => {
        const p = path.join(dir, n)
        return statSync(p).isDirectory() ? walk(p) : [p]
      })
    : []
const code = ["app", "components", "lib", "hooks", "scripts"]
  .flatMap(walk)
  .filter((f) => /\.(tsx?|mjs|css)$/.test(f))
const read = (f) => readFileSync(f, "utf8")

// 1. 안 쓰는 의존성 — 코드에서 import하지 않는 패키지(피어 · 도구 · CSS로만 쓰는 것은 예외)
const PEERS = new Set([
  "@internationalized/date",
  "@react-aria/ssr",
  "@react-aria/utils",
  "react-aria",
  "react-aria-components",
  "react-dom",
])
const all = code.map(read).join("\n") + read("package.json")
for (const dep of Object.keys(pkg.dependencies ?? {})) {
  if (PEERS.has(dep)) continue
  const used =
    all.includes(`"${dep}"`) ||
    all.includes(`"${dep}/`) ||
    all.includes(`'${dep}'`) ||
    all.includes(`@import "${dep}`)
  if (!used) failures.push(`안 쓰는 의존성: ${dep}`)
}

// 2. 옛 UI 흔적 — 코드 · 설정에서
const OLD = [
  /shadcn/i,
  /@base-ui\//,
  /class-variance-authority/,
  /\bcva\b/,
  /components\/ui\//,
  /theme-provider/,
  /next-themes/,
  /tw-animate-css/,
]
for (const f of [...code, ".prettierrc", "eslint.config.mjs", "package.json"]) {
  if (!existsSync(f) || f.endsWith("check-residue.mjs")) continue
  const text = read(f)
  for (const re of OLD)
    if (re.test(text)) failures.push(`옛 UI 흔적 ${re} — ${f}`)
}
if (existsSync("components.json"))
  failures.push("옛 UI 설정 파일: components.json")

// 3. 무시 파일 끝 줄바꿈 — 없으면 덧붙인 줄이 마지막 줄과 붙어 둘 다 무효(backlog 4)
for (const f of [".prettierignore", ".gitignore"])
  if (existsSync(f) && !read(f).endsWith("\n"))
    failures.push(`${f} 끝에 줄바꿈이 없다`)

// 4. 컴포넌트 안쪽 슬롯을 바깥에서 오버라이드하는 선택자 — 「[&_[data-slot=…]]:…」 · 같은 뜻의 「**:data-[slot=…]:…」 (backlog 28 · B42)
//    컴포넌트는 안쪽 슬롯마다 classNames 자리를 연다(components/kit/slots.ts). 바깥에서 오버라이드하면 컴포넌트 구조가 바뀔 때 소리 없이 깨진다
//    템플릿 · 사용하는 앱 모두 — app · components에서 세어 0이 아니면 실패
const SLOT_OVERRIDE = /\[&_\[data-slot|\*\*:data-\[slot/g
for (const f of ["app", "components"]
  .flatMap(walk)
  .filter((f) => /\.(tsx?|mjs|css)$/.test(f))) {
  const n = read(f).match(SLOT_OVERRIDE)?.length ?? 0
  if (n)
    failures.push(
      `컴포넌트 안쪽 슬롯을 바깥에서 오버라이드하는 선택자 ${n}회 — ${f} (컴포넌트의 classNames 슬롯을 쓴다)`
    )
}

// 5. 샘플 화면 레지스트리 — 프리셋 레지스트리(보일러플레이트 backlog 30 · B39)를 이 레포의 샘플 화면 레지스트리로 바꿔 남긴다(W1-첫일 5절 5 「프리셋」)
//    레지스트리 = app/(sample)/_sample/registry.ts의 SCREENS(첫 화면 목차 · 검토 바 · 공통 테스트가 읽는 표). 셸은 프로젝트에 남는 것이라
//    데모 앱은 80 · 81 · 82의 뼈대로 그린다
//    가. 레지스트리 항목의 주소(path · steps)마다 샘플 화면 파일(page.tsx)이 있다
//    나. 샘플 화면 파일(app/(sample)/screens/**/page.tsx · 예제 페이지 app/examples/**/page.tsx — D10 ⑤)마다 레지스트리 줄이 있다 — 레지스트리 밖 화면은 목차 · 테스트에 잡히지 않는다
//    다. 레지스트리 항목마다 테스트 파일(tests/screens/<slug>.mjs)이 있다
//    라. 셸 — 웹 데모 레이아웃은 WebShell(템플릿 SiteFrame — 80 StickyHeader · 82 Footer), 어드민은 AdminShell(템플릿 AdminFrame — 81 SideNav),
//       셸 없는 화면은 템플릿 PlainFrame으로 그린다(D10 ④ — 셸 레이아웃은 패키지 templates 단계의 템플릿이 쥔다)
const SCREEN_REG = "app/(sample)/_sample/registry.ts"
const SCREEN_DIR = "app/(sample)/screens"
// 화면 파일을 찾는 위치와 그 주소의 루트 — 예제 페이지(D10 ⑤)는 데모 셸 밖 /examples/<slug>(패키지 examples/*.tsx를 그 셸 템플릿 안에 그림)
const SCREEN_ROOTS = [
  [SCREEN_DIR, "app/(sample)"],
  ["app/examples", "app"],
]
// 파일 → 주소 형식(경로 그룹 「(…)」은 주소에 없고, [이름]은 한 세그먼트)
const routeOf = (f, base) =>
  "/" +
  relPath(base, path.dirname(f))
    .split("/")
    .filter((s) => !/^\(.+\)$/.test(s))
    .join("/")
const routeRe = (r) =>
  new RegExp(
    "^" +
      r
        .split("/")
        .map((s) =>
          /^\[.+\]$/.test(s) ? "[^/]+" : s.replace(/[.*+?^${}()|\\]/g, "\\$&")
        )
        .join("/") +
      "$"
  )
if (!existsSync(SCREEN_REG))
  failures.push(`샘플 화면 레지스트리가 없다 — ${SCREEN_REG}`)
else {
  // 항목 = slug에 글자 값이 있는 객체(타입 선언 「slug: string」은 항목이 아니다)
  const rows = [
    ...read(SCREEN_REG).matchAll(/\{[^{}]*\bslug:\s*["'`][^{}]*\}/g),
  ].map(([body]) => ({
    slug: body.match(/\bslug:\s*["'`]([^"'`]+)["'`]/)?.[1],
    urls: [
      body.match(/\bpath:\s*["'`]([^"'`]+)["'`]/)?.[1],
      ...[
        ...(body.match(/\bsteps:\s*\[([^\]]*)\]/)?.[1] ?? "").matchAll(
          /["'`]([^"'`]+)["'`]/g
        ),
      ].map((m) => m[1]),
    ]
      .filter(Boolean)
      .map((u) => u.split(/[?#]/)[0]),
  }))
  if (!rows.length)
    failures.push(`샘플 화면 레지스트리에 항목이 없다 — ${SCREEN_REG}`)
  const pages = SCREEN_ROOTS.flatMap(([dir, base]) =>
    walk(dir)
      .filter((f) => path.basename(f) === "page.tsx")
      .map((f) => ({ f, re: routeRe(routeOf(f, base)) }))
  )
  for (const r of rows) {
    if (!r.slug || !r.urls.length) {
      failures.push(
        `샘플 화면 레지스트리의 항목에 slug · path가 없다 — ${SCREEN_REG} (${r.slug ?? "slug 없음"})`
      )
      continue
    }
    for (const u of r.urls)
      if (!pages.some((p) => p.re.test(u)))
        failures.push(
          `샘플 화면 레지스트리 ${r.slug}의 주소 ${u}에 화면 파일이 없다 — ${SCREEN_ROOTS.map(([d]) => d).join(" · ")}/…/page.tsx`
        )
    if (!existsSync(`tests/screens/${r.slug}.mjs`))
      failures.push(
        `샘플 화면 레지스트리 ${r.slug}의 테스트 파일이 없다 — tests/screens/${r.slug}.mjs`
      )
  }
  for (const p of pages)
    if (!rows.some((r) => r.urls.some((u) => p.re.test(u))))
      failures.push(
        `레지스트리 밖 샘플 화면 — ${p.f} (${SCREEN_REG}에 항목 · steps를 더하거나 화면을 지운다)`
      )
  const SHELLS = [
    [
      `${SCREEN_DIR}/(web)/layout.tsx`,
      "WebShell",
      "app/(sample)/_sample/web-shell.tsx",
      ["SiteFrame"],
    ],
    [
      `${SCREEN_DIR}/admin/layout.tsx`,
      "AdminShell",
      "app/(sample)/_sample/admin-shell.tsx",
      ["AdminFrame"],
    ],
    [
      `${SCREEN_DIR}/(bare)/layout.tsx`,
      "PlainFrame",
      `${SCREEN_DIR}/(bare)/layout.tsx`,
      ["PlainFrame"],
    ],
  ]
  for (const [layout, shell, file, parts] of SHELLS) {
    if (!existsSync(layout) || !new RegExp(`<${shell}\\b`).test(read(layout)))
      failures.push(`데모 셸 — ${layout}이 ${shell}로 그리지 않는다`)
    const imports = existsSync(file)
      ? [
          ...read(file).matchAll(
            /import\s*\{([^}]*)\}\s*from\s*["']kriedombu-ui["']/g
          ),
        ]
          .flatMap((m) => m[1].split(","))
          .map((s) => s.trim())
      : []
    for (const part of parts)
      if (!imports.includes(part))
        failures.push(
          `데모 셸 — ${file}이 kriedombu-ui의 ${part}를 부르지 않는다(셸은 템플릿 SiteFrame · AdminFrame · PlainFrame으로 — D10 ④)`
        )
  }
}
// 5 마. 제거한 보일러플레이트 잔재(docs/보일러플레이트-짝.md — 끝에 남는 것 0)가 다시 생기지 않고, 코드가 import하지 않는다
const WALKED = [
  "app/_base",
  "app/presets.css",
  "lib/presets",
  "app/api",
  "lib/api",
] // app/api · lib/api = HTTP 목 API(결정 97로 제거)
for (const w of WALKED)
  if (existsSync(w))
    failures.push(
      `제거한 보일러플레이트 잔재가 다시 생겼다 — ${w} (짝 컴포넌트를 쓴다 · docs/보일러플레이트-짝.md)`
    )
const WALKED_SPEC =
  /(^|\/)_base(\/|$)|(^|\/)presets\.css$|(^|\/)lib\/presets(\/|\.|$)/
for (const f of code) {
  if (f.endsWith("check-residue.mjs")) continue
  for (const m of read(f).matchAll(
    /(?:\bfrom|\bimport|@import)\s*\(?\s*["'`]([^"'`]+)["'`]/g
  ))
    if (WALKED_SPEC.test(m[1]))
      failures.push(
        `제거한 보일러플레이트 잔재를 부른다 — ${f}: ${m[1]} (짝 컴포넌트를 쓴다 · docs/보일러플레이트-짝.md)`
      )
}

// 6. 템플릿 전용 — 사용하는 앱은 지운다(목록은 scripts/lib/template-only.mjs).
//    보일러플레이트에서는 프리셋 레지스트리 · 변형 컴포넌트가 사용하는 앱에 남지만, 이 레포는 짝을 확인하며 제거했다(5 마)
//    사용하는 앱에 남는 코드가 템플릿 전용을 import하면 사용하는 앱에서 지울 때 깨진다(두 모드 모두 — 템플릿에서 먼저 막는다)
const KEEP = [
  ...walk("components"),
  ...walk("lib/presets").filter((f) => !f.startsWith("lib/presets/samples")),
  "app/layout.tsx",
  "app/not-found.tsx",
  "app/error.tsx",
  "app/global-error.tsx",
  "app/(site)/layout.tsx",
].filter((f) => existsSync(f) && /\.(tsx?|mjs)$/.test(f))
const ONLY_IMPORT =
  /from\s+["']@\/(lib\/sample|lib\/presets\/samples|app\/\(presets\)|app\/\(site\)\/\(sample\))[/"']/
for (const f of KEEP) {
  const m = read(f).match(ONLY_IMPORT)
  if (m)
    failures.push(
      `사용하는 앱에 남는 코드가 템플릿 전용(@/${m[1]})을 import한다 — ${f} (모델 · 값은 쓰는 쪽이 전달한다)`
    )
}

// 7. 사용하는 앱에서만 — 템플릿에서 받은 자리 표시자 · 데모 · 대기열이 남았나
if (!TEMPLATE) {
  const site = existsSync("lib/site.ts") ? read("lib/site.ts") : ""
  if (/사이트 이름|파생 레포에서 교체|회사명/.test(site))
    failures.push("자리 표시자 사이트 값이 남았다 — lib/site.ts")
  if (/["'`]\/kit(\/|\?|["'`])/.test(site))
    failures.push("컴포넌트 데모(/kit)을 가리키는 메뉴가 남았다 — lib/site.ts")
  const home = "app/(site)/page.tsx"
  if (existsSync(home) && /자리표시/.test(read(home)))
    failures.push(`자리 표시자 첫 화면이 남았다 — ${home}`)
  for (const f of TEMPLATE_ONLY)
    if (existsSync(f)) failures.push(`템플릿 전용이 남았다 — ${f}`)
  // create-next-app 기본 파비콘(템플릿이 물려받은 app/favicon.ico — 25,931바이트 · sha256 아래) — 사용하는 앱은 제 아이콘으로 바꾼다 (backlog 44)
  const NEXT_FAVICON =
    "2b8ad2d33455a8f736fc3a8ebf8f0bdea8848ad4c0db48a2833bd0f9cd775932"
  if (
    existsSync("app/favicon.ico") &&
    createHash("sha256")
      .update(readFileSync("app/favicon.ico"))
      .digest("hex") === NEXT_FAVICON
  )
    failures.push(
      "create-next-app 기본 파비콘이 남았다 — app/favicon.ico(지우고 제 아이콘을 app/icon.* · apple-icon.*로)"
    )
  // problem type URI의 자리 표시자 주소 — 사용하는 앱은 실제 문서 주소로 바꾼다(RFC 9457 §3.1.1 · lib/mock/http.ts의 PROBLEM_BASE) (backlog 57)
  for (const f of code) {
    if (f.endsWith("check-residue.mjs")) continue
    if (/example\.com\/problems\//.test(read(f)))
      failures.push(
        `problem type의 자리 표시자 주소(example.com/problems/)가 남았다 — ${f} (실제 문서 주소로)`
      )
  }
}

if (failures.length) {
  console.error(
    `잔재 검사 실패 ${failures.length}건 (${TEMPLATE ? "템플릿" : "사용하는 앱"} 모드)\n- ${failures.join("\n- ")}`
  )
  process.exit(1)
}
console.log(`잔재 검사 통과 (${TEMPLATE ? "템플릿" : "사용하는 앱"} 모드)`)
