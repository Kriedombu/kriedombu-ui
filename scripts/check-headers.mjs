// 응답 머리글 검사 (backlog 64) — next.config.ts의 headers() · poweredByHeader · experimental.mcpServer가 실제 응답에 걸렸는가
//   1. 일반 빌드(next start): 모든 레이아웃 경로(문서 — 목차 첫 화면 · 견본 화면 대장의 화면 · 틀 · 부품 쪽, scripts/lib/paths.mjs) ·
//      정적 파일(첫 화면이 부르는 /_next/static 하나) · 아이콘 · 없는 주소(404 문서)마다 보안 머리글 넷이 아래 값 그대로 · X-Powered-By 없음
//      결정 97로 뺌: Route Handler(/api/me) — HTTP 목 API를 견본 앱에서 뺐다(Route Handler가 다시 생기면 그 주소를 extra에 더한다)
//      아이콘은 첫 화면 문서의 <link rel="icon">(· apple-touch-icon) 주소를 잰다 — 200이어야 한다. 주소를 박아 두면(/favicon.ico) 잎(제 아이콘 app/icon.* —
//      잔재 검사가 기본 favicon.ico를 지우게 한다)에서 늘 404를 재고도 통과한다(backlog 80 · 잎 158766 실측)
//   2. 개발 서버(next dev): Origin 없는 POST /_next/mcp(tools/list) → 404 — 켜져 있으면 200 · text/event-stream · 도구 9(Next 16.3.8 실측)
//   HSTS · 스테이징 noindex는 잎의 배포 설정 몫이라 보지 않는다. 잎이 머리글 값을 바꾸면 아래 표도 같이 바꾼다
// 사용: pnpm build 뒤 `pnpm check:headers`(검토 빌드 뒤에 돌려도 같다 — 머리글은 두 빌드에 같다). 같은 폴더에 `pnpm dev`가 떠 있으면 끄고 돌린다
import { layoutPaths } from "./lib/paths.mjs"
import { startServer } from "./lib/server.mjs"

const EXPECTED = {
  "content-security-policy":
    "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
  "x-frame-options": "DENY",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
}

const failures = []
const look = (label, res) => {
  for (const [key, want] of Object.entries(EXPECTED)) {
    const got = res.headers.get(key)
    if (got !== want)
      failures.push(
        `${label}: ${key} ${got === null ? "없음" : `「${got}」`}(기대 「${want}」)`
      )
  }
  const powered = res.headers.get("x-powered-by")
  if (powered !== null)
    failures.push(
      `${label}: X-Powered-By: ${powered} — 서버 이름을 흘린다(poweredByHeader: false)`
    )
}

let checked = 0
let icons = null // 첫 화면 문서의 아이콘 링크 주소
const server = await startServer("HEADERS_PORT")
try {
  let asset = null
  for (const p of layoutPaths()) {
    const res = await fetch(server.base + p, { redirect: "manual" })
    const body = await res.text()
    look(`${p} (${res.status})`, res)
    checked++
    asset ??= body.match(/\/_next\/static\/[^"'\s?]+\.js/)?.[0] ?? null
    icons ??= [
      ...body.matchAll(/<link\b[^>]*\brel="(?:icon|apple-touch-icon)"[^>]*>/g),
    ]
      .map((m) => m[0].match(/\bhref="([^"]+)"/)?.[1])
      .filter(Boolean)
  }
  const extra = ["/__headers-check-missing"]
  if (asset) extra.push(asset)
  else failures.push("첫 화면 문서에서 /_next/static의 스크립트를 찾지 못했다")
  for (const p of extra) {
    const res = await fetch(server.base + p, { redirect: "manual" })
    await res.arrayBuffer()
    look(`${p} (${res.status})`, res)
    checked++
  }
  if (!icons?.length)
    failures.push(
      '첫 화면 문서에 아이콘 링크(<link rel="icon">)가 없다 — app/favicon.ico 또는 app/icon.*'
    )
  for (const href of icons ?? []) {
    const res = await fetch(new URL(href, server.base), { redirect: "manual" })
    await res.arrayBuffer()
    const p = new URL(href, server.base).pathname
    if (res.status !== 200)
      failures.push(
        `아이콘 ${p}: ${res.status}(기대 200 — 문서가 가리키는 아이콘이 없다)`
      )
    look(`아이콘 ${p} (${res.status})`, res)
    checked++
  }
} catch (e) {
  failures.push(`일반 빌드 실행 오류: ${e.message.split("\n")[0]}`)
} finally {
  server.stop()
}

let mcp = "재지 못함"
try {
  const dev = await startServer("HEADERS_DEV_PORT", { dev: true })
  try {
    const res = await fetch(`${dev.base}/_next/mcp`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "tools/list",
        params: {},
      }),
    })
    const text = await res.text()
    const tools = new Set(
      [...text.matchAll(/"name":"([^"]+)"/g)].map((m) => m[1])
    ).size
    mcp = `${res.status}`
    if (res.status !== 404)
      failures.push(
        `개발 서버 POST /_next/mcp → ${res.status}(${res.headers.get("content-type")} · 도구 ${tools})(기대 404) — 개발 서버 MCP가 열려 있다(experimental.mcpServer: false)`
      )
  } finally {
    dev.stop()
  }
} catch (e) {
  failures.push(`개발 서버 실행 오류: ${e.message.split("\n")[0]}`)
}

if (failures.length) {
  console.error(
    `응답 머리글 검사 실패 ${failures.length}건\n- ${failures.slice(0, 40).join("\n- ")}${failures.length > 40 ? `\n- … ${failures.length - 40}건 더` : ""}`
  )
  process.exit(1)
}
console.log(
  `응답 머리글 검사 통과 — 일반 빌드 ${checked}개 응답(문서 · 정적 파일 · 아이콘 ${icons?.map((h) => new URL(h, "http://x").pathname).join(" · ")} · 404)에 보안 머리글 넷 · X-Powered-By 없음 · 개발 서버 POST /_next/mcp → ${mcp}`
)
