import type { NextConfig } from "next"
import { readFileSync, readdirSync } from "node:fs"
import path from "node:path"
import { PHASE_DEVELOPMENT_SERVER } from "next/constants"

/** 템플릿 열(레지스트리 단계 「템플릿」)의 slug — 레지스트리 파일 글에서 읽는다.
 *  설정은 TS 레지스트리(데모를 늦게 불러오는 함수)를 import하지 않고, 패키지 앱(pnpm pkg:app)은 scripts를 옮기지 않는다. 0개면 던진다 */
function templateSlugs() {
  const dir = path.join(process.cwd(), "app/(kui)/parts/_registry")
  const slugs = readdirSync(dir)
    .filter((f) => f.endsWith(".ts"))
    .flatMap((f) => [
      ...readFileSync(path.join(dir, f), "utf8").matchAll(/\{([^{}]*)\}/g),
    ])
    .map((m) => m[1])
    // 단계 「템플릿」 = 그룹 「템플릿」(check:layers ④가 지킴) — 그룹은 파일 상수(const group)라 글로 읽히지 않아 단계로 고른다
    .filter((b) => /\blayer:\s*"템플릿"/.test(b))
    .map((b) => b.match(/\bslug:\s*"([^"]+)"/)?.[1])
    .filter((s): s is string => Boolean(s))
  if (!slugs.length) throw new Error(`${dir}에서 템플릿 slug를 읽지 못했다`)
  return slugs
}

const config = (phase: string): NextConfig => ({
  // 빌드 폴더 — 기본 .next. 검토 서버(scripts/review-server.mjs)만 KUI_DIST_DIR=.next-review로 따로 빌드 · 서빙한다:
  // 게이트 · 검사의 빌드(pnpm build · build:review)가 .next를 덮어써도 사람이 보는 서버는 이전 번들을 섞어 내보내지 않는다
  distDir: process.env.KUI_DIST_DIR || ".next",
  // 서버 이름을 흘리지 않는다 — 기본은 문서 응답에 X-Powered-By: Next.js (backlog 64)
  poweredByHeader: false,
  // 개발 서버의 /_next/mcp를 끈다 — 기본은 켜짐(Origin 없는 POST에 200 · 도구 9 — Next 16.3.8 실측). `pnpm dev`를 띄운 채
  // 다른 사이트를 열면 프로젝트 경로 · 오류 · 로그가 샐 수 있다. 운영 서버(next start)에는 없다 (backlog 64)
  experimental: { mcpServer: false },
  // 보안 응답 헤더 — 모든 경로(문서 · Route Handler · 정적 파일). CSP는 frame-ancestors · base-uri · form-action · object-src만:
  // script-src · style-src는 건드리지 않는다(Next의 인라인 스크립트 · 스타일을 깨지 않으려고). X-Frame-Options는 frame-ancestors를
  // 모르는 옛 브라우저용. HSTS(https 배포에서만) · 스테이징 noindex는 사용하는 앱의 배포 설정 담당이라 여기 넣지 않는다 (backlog 64)
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value:
              "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
          },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      // 셸 템플릿 데모(D10 ④)만 같은 출처의 컴포넌트 페이지(/parts/<slug>)이 iframe으로 띄운다 — 셸 템플릿은 main을 그려 컴포넌트 페이지(main 안)에 바로 둘 수 없음.
      // 같은 열쇠는 뒤 항목이 앞을 오버라이드한다(Next headers 「Header Overriding Behavior」) — 같은 출처만 · 다른 경로는 그대로 'none' · DENY
      // 문서 사이트의 예제 페이지 축소 미리보기 — 같은 출처의 문서 페이지가 iframe으로 띄운다
      ...["/frame-demo/:path*", "/examples/:path*"].map((source) => ({
        source,
        headers: [
          {
            key: "Content-Security-Policy",
            value:
              "frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'",
          },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      })),
    ]
  },
  // 공개 빌드(문서 사이트 — 쇼케이스 재설계 설계 1-3): 옛 주소 → 새 주소 308. 검토 빌드 · 개발 서버에는 걸지 않는다 —
  // /parts/<slug>는 컴포넌트 테스트 · 그림 기준이 도는 캔버스, / 는 판정 목차(app/page.tsx가 빌드 때 값으로 고름).
  // rewrite는 두지 않는다(결정 206 — 쿼리로 바뀌는 경로의 rewrite 캐시 꼬임). 쿼리(?layer · ?group · ?theme …)는 Next가 그대로 넘긴다
  async redirects() {
    if (
      phase === PHASE_DEVELOPMENT_SERVER ||
      process.env.NEXT_PUBLIC_REVIEW === "1"
    )
      return []
    const templates = templateSlugs()
    return [
      { source: "/parts", destination: "/components", permanent: true },
      ...templates.map((slug) => ({
        source: `/parts/${slug}`,
        destination: `/templates/${slug}`,
        permanent: true,
      })),
      {
        source: "/parts/:slug",
        destination: "/components/:slug",
        permanent: true,
      },
      { source: "/guide", destination: "/get-started", permanent: true },
    ]
  },
  // 검토 모드(상태 스위치 · 검토 바 · 목 리셋)를 빌드 때 값으로 박는다 — 정의하지 않으면 서버 번들이 실행 때 env를 읽어
  // 일반 빌드도 실행 env 하나로 다시 켜진다(Next 16.3.4 실측 — components/review/mode.ts). 기본은 꺼짐 "0"
  env: { NEXT_PUBLIC_REVIEW: process.env.NEXT_PUBLIC_REVIEW ?? "0" },
})

export default config
