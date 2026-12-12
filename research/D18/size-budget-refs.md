# 디자인 시스템 패키지의 번들 크기 예산 — 레퍼런스 조사

조사일 2026-12-12. 1차 문서 · 레포 설정 파일을 직접 받아 읽은 것을 앞에 두었습니다. 레포 설정은 그날 기본 브랜치(main · master · canary)의 raw 파일입니다. 「확인 못 함」은 찾지 못했거나 읽지 못한 것이고, 「추정」은 제 판단입니다.

---

## 1. 예산을 정하는 법

### 1.1 두 가지가 있습니다

| 종류 | 내용 | 근거 |
| --- | --- | --- |
| ① 지금 측정한 값 + 여유 | 지금 크기를 측정하고 그 위에 여유를 얹어 「더 커지지 않게」 막습니다. 회귀(regression)를 막는 용도입니다 | size-limit README · web.dev 「Your first performance budget」(지금보다 20% 빠르게) |
| ② 사용자 조건에서 거꾸로 | 기준 기기 · 망 · 목표 시간을 먼저 정하고, 그 시간 안에 받을 수 있는 바이트를 거꾸로 계산합니다 | MDN · web.dev 「Performance budgets 101」 · Alex Russell 「Performance Inequality Gap」 |

라이브러리(패키지)는 ①, 앱(페이지)은 ②로 정하고 앱의 몫을 라이브러리 예산으로 나누는 패턴이 많습니다(추정 — 아래 사례에서 라이브러리는 모두 ①이고, ②는 페이지 단위 글에서만 나옵니다).

### 1.2 GOV.UK Service Manual — 「How to test frontend performance」

- URL: https://www.gov.uk/service-manual/technology/how-to-test-frontend-performance (최종 수정 2019-03-14)
- 인용: "A performance budget is where you set a limit for a specific feature of your page. This could be a specific load time, the number of requests a webpage makes, the size of the page, or a combination of these things."
- 인용: "Every time you modify a page or add to it, check to see if you're still within your budget." 넘으면 "optimising a feature on your page / removing a feature from your page / not adding the new feature to your page".
- 인용: "It's important to set your performance budget as early as possible in the service design process. Applying a budget halfway through building a service will limit its effectiveness".
- **숫자 · 기기 · 망 기준 · 여유 %는 이 페이지에 없습니다.** CI 도구 이름도 없습니다(Lighthouse · WebPageTest · PageSpeed Insights · sitespeed.io를 테스트 도구로만 듭니다).

### 1.3 web.dev

**「Performance budgets 101」**(Milica Mihajlija) — https://web.dev/articles/performance-budgets-101
- 기본값 인용: "Under 5 s Time to Interactive" · "Under 170 KB of critical-path resources (compressed/minified)" · "These numbers are calculated based on real-world baseline devices and 3G network speed."
- 예: "Our home page must load and get interactive in < 5 s on slow 3G on a Moto G4 phone"
- 인용: "Focus on asset sizes in the early phases of a project and start tracking FCP and TTI as soon as possible."
- 경고 · 오류 두 단계나 여유 %는 이 페이지에 없습니다.

**「Your first performance budget」** — https://web.dev/articles/your-first-performance-budget
- 사용자가 차이를 느끼는 임계값이 20%라서, 이미 있는 사이트는 「지금보다 20% 빠르게」로 첫 예산을 두라고 합니다. 경쟁 사이트 "10 or so"와 견주라고도 합니다.
- 조건별 예시 표(단위가 적혀 있지 않으나 합계로 보아 KB — 압축 뒤):

| 조건 | 합계 | JS | 이미지 | CSS | HTML | 글꼴 | TTI |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Slow 3G · Moto G4 | 약 170 | 100 | 30 | 10 | 10 | 20 | 5초 |
| Slow 4G · Moto G4 | 약 345 | 200 | 50 | 35 | 30 | 30 | 3초 |
| WiFi · 데스크톱 | 약 750 | 300 | 250 | 50 | 50 | 100 | 2초 |

- Lighthouse 성능 점수 85 이상 예산 · Lighthouse CI로 PR마다 강제를 권합니다.
- 주의: TTI는 지금 Lighthouse 지표가 아니고(이후 LCP · INP · TBT 중심), 170KB · 3G 기준은 옛 글의 예시값입니다(추정 — 글에 날짜가 없음).

### 1.4 MDN — 「Performance budgets」

- URL: https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Performance_budgets
- 거꾸로 계산 인용: "The first step is to measure the devices and connection speeds where your users are coming from (e.g., A ~$200 Android device over a 3G connection), using multiple [tools]. These time-based metrics will translate into file-size budgets."
- 기본 목표 인용: "achieve Time to Interactive under 5 seconds in 3G/4G, and under 2 seconds for subsequent loads."
- **두 단계** 인용: "A budget should include 2 levels: Warning. Error." — "The warning level allows you to be proactive and plan any tech debt, while not blocking development or deploys." · "The error level is an upper bound limit, where changes will have a negative and noticeable impact."
- 도구로 webpack performance 기능 · bundlesize · Lighthouse Bot을 듭니다. 여유 %는 없습니다.

### 1.5 Addy Osmani — 「Start Performance Budgeting」(2018-10-02)

- URL: https://addyosmani.com/blog/performance-budgets/
- 기기 등급마다 예산을 따로: 모바일 JS 170KB 미만(min + gzip) · 데스크톱 1.5MB 미만.
- 사례: Tinder가 bundlesize로 **메인 번들 170KB · CSS 20KB** 예산을 PR 커밋마다 검사.
- webpack `performance.hints`로 넘으면 경고 · 실패.

### 1.6 Alex Russell — 「The Performance Inequality Gap, 2026」(2025-11)

- URL: https://infrequently.org/2025/11/performance-inequality-gap-2026/ (시리즈 https://infrequently.org/series/performance-inequality/)
- **거꾸로 계산의 가장 새 1차 자료**입니다. 75백분위 사용자를 흉내 내는 조건: 하향 9 Mbps · 상향 3 Mbps · RTT 100 ms · 기기 Samsung Galaxy A24 4G(또는 같은 급) · HP 14 노트북. 목표 3초 · 5초 페이지 로드. TLS 연결 2개 가정.
- 임계 경로(critical-path) 예산:

| 목표 | 꼴 | 합계 | JS | 나머지 |
| --- | --- | --- | --- | --- |
| 3초 | JS 적음(JS 15%) | 2.0 MiB | 0.3 MiB | 1.7 MiB |
| 3초 | JS 많음(JS 50%) | 1.2 MiB | 0.62 MiB | 0.62 MiB |
| 5초 | JS 적음 | 3.7 MiB | 0.57 MiB | 3.2 MiB |
| 5초 | JS 많음 | 2.3 MiB | 1.15 MiB | 1.15 MiB |

- 인용: "When JavaScript grows as a proportion of critical-path resources, the impact of higher CPU cost per byte reduces budgets." — JS가 늘면 바이트당 CPU 비용 때문에 예산 전체가 줄어듭니다.
- 이 표의 크기가 압축 전인지 뒤인지는 글에 적혀 있지 않습니다(확인 못 함). 2024판은 「3초 · 압축 JS 365KiB 이하」로 요약되어 있으나 본문은 읽지 않았습니다(확인 못 함).

### 1.7 여유를 몇 %로 두는가 — 모은 것

| 출처 | 여유 |
| --- | --- |
| size-limit README(앱 · 큰 라이브러리) | "Add 25% to the current total size and use that as the limit" |
| size-limit README(작은 라이브러리) | 지금 크기에 "add just a little bit (a kilobyte, maybe)" |
| web.dev | 지금보다 20% 빠르게(여유가 아니라 개선 목표) |
| MDN | % 없음 — 경고 · 오류 두 단계 |
| 실제 레포 한도(아래 2절) | TanStack Query 「react minimal」 9.99 kB · 「typical」 10.00 kB처럼 지금 값 바로 위에 붙인 패턴이 있습니다(지금 값은 확인 못 함 — 여유 %를 거꾸로 셀 수 없음) |

---

## 2. 실제 레포의 크기 검사 설정

### 2.1 디자인 시스템 · 컴포넌트 라이브러리

| 레포 | 도구 | 무엇을 측정하는가 | 압축 | 한도(실패) | 근거 파일 |
| --- | --- | --- | --- | --- | --- |
| Primer React(`primer/react`) | 자체 스크립트 `get-export-sizes.cjs`(rolldown + terser + gzip-size) · size-limit 11.2.0 + `@size-limit/preset-big-lib`도 설치 | **진입점마다, 그리고 내보낸 이름 하나하나마다** `export { X } from '<진입점>'`를 rolldown으로 묶고 terser로 줄여 잼. dependencies · devDependencies · peerDependencies는 모두 바깥(external). CSS 모듈은 빈 객체로 바꿔 JS만 잼 | gzip(min) · gzip(원본) · min · 원본 넷을 표로 | **없음** — CI `sizes` 작업이 GitHub 작업 요약에 표를 올림. size-limit 항목(`packages/react/dist/browser.esm.js` · `browser.umd.js`, `webpack: false` · `running: false`)에도 `limit`이 없음 | `package.json` "size-limit" · `.github/workflows/ci.yml` `sizes` · `packages/react/script/get-export-sizes.cjs` |
| MUI(`mui/material-ui`) · Base UI(`mui/base-ui`) | `@mui/internal-bundle-size-checker`(vite 기반 — 패키지 의존성 `vite ^8.4.1` · `rollup-plugin-visualizer`) | 진입점 목록: `{ id: '@mui/material', expand: true }`(package.json exports마다 하나씩 펼침) · `'@mui/material/styles#createTheme'`(이름 하나만 import) 등. 바깥은 지정 안 하면 **peerDependencies를 자동 제외** | "minified and gzipped" | **없음** — 기준 브랜치 스냅숏과 견준 마크다운 보고 · PR 댓글(`comment: true`) · S3에 스냅숏 올림 | `test/bundle-size/bundle-size-checker.config.mjs` · mui-public `packages/bundle-size-checker/README.md` |
| GOV.UK Frontend(`alphagov/govuk-frontend`) | 자체 `shared/stats` + 워크플로 `stats-comment.yml` | ① `dist/**/*.{css,js,mjs}` 파일 크기 전부 ② Rollup 통계로 **모듈마다** 묶은 크기 · 줄인 크기. 기준(base) ↔ PR(head)을 견줘 PR 댓글 | **압축 안 함** — `fs.stat`의 size(원시 바이트) | **없음**(실패 단계를 찾지 못함 — 추정) | `.github/workflows/stats-comment.yml` · `shared/stats/src/index.mjs` · `shared/lib/files.js` |
| Chakra UI · Mantine · Radix Primitives · HeroUI · Headless UI | — | 루트 package.json · 워크플로 목록에서 크기 검사를 찾지 못함 | — | — | 각 레포 루트 `package.json` · `.github/workflows/` |
| Carbon · Shopify Polaris · React Spectrum(react-aria) | — | GitHub 코드 검색으로 `size-limit` · `bundlewatch` · `bundlesize`를 찾지 못함(React Spectrum은 블로그 글 하나만 걸림) | — | — | GitHub 코드 검색(기본 브랜치) |
| Atlassian Design System | — | 주 레포가 공개 GitHub에 없어 읽지 못함 | — | — | 확인 못 함 |

요점: **큰 디자인 시스템 셋(Primer · MUI · GOV.UK)은 실패시키는 한도를 두지 않고, 기준 브랜치와의 차이를 PR에 보고**합니다. 사람이 차이를 보고 판단하는 패턴입니다.

### 2.2 한도로 실패시키는 라이브러리(컴포넌트 라이브러리는 아니지만 React 생태계)

| 레포 | 도구 | 항목 | 한도 | 압축 |
| --- | --- | --- | --- | --- |
| TanStack Query | size-limit `.size-limit.json` | 「react full」 `packages/react-query/build/modern/index.js` 전체 · `ignore: ["react","react-dom"]` | 13.00 kB | brotli(size-limit 기본) |
| 〃 | 〃 | 「react minimal」 `import: "{ useQuery, QueryClient, QueryClientProvider }"` | 9.99 kB | 〃 |
| 〃 | 〃 | 「react typical」 `import: "{ useQuery, useMutation, QueryClient, QueryClientProvider }"` | 10.00 kB | 〃 |
| react-hook-form | bundlewatch(package.json "bundlewatch") | `./dist/index.cjs.js` 파일 하나 | 17.0 kB | gzip(bundlewatch 기본) |
| emotion | bundlesize(package.json "bundlesize") | `emotion.umd.min.js` · `styled.umd.min.js` · `core.umd.min.js` | 7 Kb · 9.7 Kb · 7 Kb | gzip(bundlesize 기본) |
| nanostores | size-limit | 「Atom」 `{ atom }` · 「Popular Set」 `{ map, computed }` | 351 B · 844 B | brotli |
| nanoid | size-limit | `{ nanoid }` 등 이름마다 | 117 B 등 | brotli |
| PostCSS | size-limit | `lib/postcss.js` | 16.5 KB | brotli |

TanStack Query의 패턴 — **「전체」 하나 + 「흔히 쓰는 import 그룹」 몇 개, peer(react)는 빼고** — 이 컴포넌트 라이브러리에 옮기기 쉬운 모양입니다(추정).

### 2.3 Next.js 자체

- `vercel/next.js` 워크플로 목록에서 크기 한도 검사를 찾지 못했습니다(build_and_test.yml에 `stats` 줄 없음). 확인 못 함.

---

## 3. 도구 비교

| 도구 | 버전 · 날짜(npm) | 무엇을 측정하는가 | 트리 셰이킹 | 기본 압축 | 기준 브랜치 비교 | 비고 |
| --- | --- | --- | --- | --- | --- | --- |
| **size-limit** | 14.3.0 · 2026-10-22 | 빈 프로젝트에 라이브러리를 넣어 묶은 결과(번들러 플러그인) 또는 파일 그대로(`file`) | **예** — `import: "{ Button }"`로 「이 import 하나가 앱에 더하는 크기」. `*`는 전체 내보냄 | **brotli**. `"gzip": true`면 gzip, `"brotli": false`면 압축 없음 | GitHub Action(`andresz1/size-limit-action`)이 PR에 댓글 · 거절 | 프리셋: `preset-small-lib` = rolldown + file · `preset-big-lib` = webpack + file + time · `preset-app` = file + time(번들러 없음). `@size-limit/esbuild`는 따로 설치. `ignore`로 peer 제외. `--why`로 무엇이 큰지 |
| **bundlewatch** | 1.2.0 · 2026-11-05 | 빌드가 끝난 **파일**(glob) 하나하나 | **아니오** — 묶지 않음. 이미 만들어진 파일을 측정함 | **gzip**(brotli · none 지원) | 예 — 대상 브랜치와 견줘 GitHub 상태로 | `maxSize` 넘으면 종료 코드 1 |
| **bundlesize** | 0.18.2 · 2024-03-15 | 빌드 파일(glob) | 아니오 | **gzip**(brotli · none) | 예(GitHub 상태) | 2024년 뒤 새 버전 없음 — 새로 고르지 않는 편(추정) |
| **단순 gzip 합**(자체 스크립트) | — | dist 파일 크기 합 | 아니오 | 고르기 나름 | 직접 만들어야 | 가장 단순. 하지만 쓰는 쪽이 일부만 import할 때의 크기를 못 봄 |
| **MUI bundle-size-checker · Primer 스크립트** | — | 진입점 · 내보낸 이름마다 묶어 잼 | **예** | gzip(min) | 스냅숏 비교 보고 | 레포 전용. 생각은 size-limit `import`와 같음 |
| **webpack `performance`** | — | 진입점 · 자산 크기 | 앱 빌드 결과라 반영됨 | 문서에 압축 여부 언급 없음 | 아니오 | 기본 `maxAssetSize` · `maxEntrypointSize` 250000바이트 · production에서 `hints: 'warning'` |
| **Lighthouse CI** | — | 실제 페이지가 받은 자원(전송 크기) | 앱 결과라 반영됨 | 전송 크기(압축된 채 받은 바이트) | LHCI 서버 · 견줌 | `resource-summary:script:size` 형식 단언 — 단위 **바이트**(budget.json은 KB). Lighthouse 본체는 12.0.0(2024-04-22)에서 "remove budgets"(budget.json · LightWallet)를 뺐고, `resource-summary`는 숨은 감사로 다시 들어와 13.8.0(2026-12-09)에도 있음. LHCI가 지금 Lighthouse 13과 함께 `budgetsFile`을 계속 받는지는 확인 못 함 |

장단점 정리:
- **트리 셰이킹을 반영하려면 「묶어서 측정」 쪽**(size-limit의 rolldown · esbuild · webpack 플러그인, MUI · Primer 스크립트)이어야 합니다. bundlewatch · bundlesize · gzip 합은 dist 파일을 통째로 측정하므로, 쓰는 쪽이 `Button` 하나만 import해도 전체 크기가 나옵니다.
- 이름 하나씩 측정하면 **어느 컴포넌트가 무엇을 끌고 오는지**(예: 한 컴포넌트가 큰 의존성을 import)를 짚을 수 있습니다. 대신 이름 수만큼 묶어서 시간이 걸립니다(Primer는 이름마다 rolldown 한 번).
- **CSS**: size-limit은 CSS 파일을 측정할 수 있으나 README가 이렇게 경고합니다 — "If you use Size Limit to track the size of CSS files, make sure to set `webpack: false`. Otherwise, you will get wrong numbers, because webpack inserts `style-loader` runtime (≈2 kB) into the bundle. With `@size-limit/rolldown` set `rolldown: false`: Rolldown does not bundle CSS and will fail on a CSS entry point." 즉 CSS는 `file` 플러그인만으로 파일 크기를 측정하는 방식입니다. Primer 스크립트는 CSS를 빈 모듈로 바꿔 JS만 측정합니다.
- **peer 의존성**: TanStack(`ignore: ["react","react-dom"]`) · Primer(dependencies · peer 모두 external) · MUI(peer 자동 제외)처럼 **peer는 빼고 측정하는 것이 일반**입니다. react-aria · HeroUI가 이 패키지의 peer인지 dependencies인지에 따라 「이 패키지가 더하는 크기」의 뜻이 달라집니다 — 둘 다 측정해 두는 것이 판단에 도움이 됩니다(추정).
- **압축**: size-limit은 brotli, bundlewatch · bundlesize · Primer · MUI는 gzip입니다. 배포 서버가 무엇으로 보내는지(Vercel 등은 brotli를 주로 씀 — 추정)에 맞추되, 다른 라이브러리와 견주려면 gzip이 흔합니다.

---

## 4. Next.js 16 앱의 첫 로드 JS를 측정하는 공식 방법

이 레포에 깔린 Next **16.5.0**의 `node_modules/next/dist/docs/`에서 직접 확인했습니다.

- **`First Load JS`는 Next 16에서 없어졌습니다.** `app/guides/upgrading/version-16.md` 인용: "**Next.js 16** removes the `size` and `First Load JS` metrics from the `next build` output. We found these to be inaccurate in server-driven architectures using React Server Components. Both our Turbopack and Webpack implementations had issues, and disagreed on how to account for Client Components payload."
- 같은 곳의 대안 인용: "The most effective way to measure actual route performance is through tools such as Chrome Lighthouse or Vercel Analytics, which focus on Core Web Vitals and downloaded resource sizes."
- 없앤 커밋: vercel/next.js #83815 「Remove JS size reporting from next build」 — CSS 청크를 JS로 셌고, 경로마다 「공통 청크」 계산이 믿을 수 없었다는 이유(https://app.semanticdiff.com/gh/vercel/next.js/commit/18e7c84af25c69c7807026a9044819ace1780abb 의 커밋 설명 요약).
- **Turbopack 번들 분석기 `next analyze`**(`app/guides/package-bundling.md` · `app/api-reference/cli/next.md`):
  - v16.1부터: `pnpm next analyze` — 경로별로 클라이언트 · 서버 보기를 바꾸고, 모듈이 들어온 import 사슬을 봅니다. 앱 빌드 결과물은 만들지 않습니다.
  - `--output`: 서버를 띄우지 않고 `.next/diagnostics/analyze`에 씁니다. `--snapshot <이름>`으로 이름 붙인 스냅숏.
  - v16.4부터: `next analyze export --snapshot <이름> [--route <경로>]` — 저장한 스냅숏을 JSON Lines로 흘립니다("for scripts or AI tools"). 경로 하나로 좁힐 수 있습니다(그래도 모듈 그래프 전체 포함).
  - JSON Lines 안에 경로마다 「첫 로드 JS 바이트 합」 같은 필드가 바로 있는지는 문서에 적혀 있지 않습니다 — 확인 못 함(실제로 뽑아 봐야 함).
  - Webpack 쪽은 `@next/bundle-analyzer` 플러그인. `production-checklist.md`는 이것과 Bundle Phobia · bundlejs를 듭니다.
- 공식 문서가 「첫 로드 JS 한도를 CI에서 실패시키는 법」을 주지는 않습니다(확인한 범위에서 없음). 쓸 수 있는 길(추정 — 공식 권장은 Lighthouse뿐):
  1. Lighthouse(또는 LHCI)의 `resource-summary:script:size` — 실제로 받은 스크립트 전송 바이트. Next 문서가 이름을 대는 도구라 가장 공식에 가깝습니다.
  2. 브라우저 테스트(Playwright)에서 첫 화면을 연 뒤 `performance.getEntriesByType('resource')` 중 스크립트의 `transferSize`(압축된 전송 크기) · `encodedBodySize`를 합해 한도와 견줌 — 레포에 이미 브라우저 테스트가 있으면 덧붙이기 쉬움(추정 · 공식 문서 근거 아님).
  3. `next analyze --output --snapshot` + `export --route`로 경로별 모듈 그래프를 받아 합산 — 필드를 확인한 뒤에만(확인 못 함).

---

## 5. 우리 패키지에 옮길 때 고를 것(조사에서 나온 선택지 — 결정 아님)

1. 예산 근거: ① 지금 측정한 값 + 여유(size-limit README 25% · 작은 라이브러리는 1 kB) ② Alex Russell 2026 표에서 앱 몫을 거꾸로 나눔 — 둘을 함께 쓰면 ②가 상한, ①이 회귀 임계값이 됩니다(추정).
2. 측정 단위: dist 전체(gzip 합 · bundlewatch) / 진입점 전체 + 흔한 import 그룹(TanStack 패턴) / 내보낸 이름마다(Primer · MUI 패턴).
3. 압축: gzip(견주기 쉬움 — Primer · MUI · bundlewatch) / brotli(size-limit 기본 · 실제 전송에 가까움).
4. peer(React · react-aria · HeroUI) 포함 여부.
5. CSS: `file`만으로 파일 크기(size-limit `webpack: false` · `rolldown: false`) 또는 bundlewatch로 CSS 파일 glob.
6. 실패시킬지 보고만 할지: MDN의 경고 · 오류 두 단계 / 큰 디자인 시스템(Primer · MUI · GOV.UK)처럼 기준 브랜치와의 차이 보고.
7. 데모 앱 첫 로드 JS: Next 16에는 `First Load JS`가 없음 → Lighthouse `resource-summary` 또는 브라우저 테스트의 전송 바이트 합.

---

## 출처

- GOV.UK Service Manual, How to test frontend performance — https://www.gov.uk/service-manual/technology/how-to-test-frontend-performance
- GOV.UK Technology blog, Why we focus on frontend performance (2019-04-18) — https://technology.blog.gov.uk/2019/04/18/why-we-focus-on-frontend-performance
- web.dev, Performance budgets 101 — https://web.dev/articles/performance-budgets-101
- web.dev, Your first performance budget — https://web.dev/articles/your-first-performance-budget
- MDN, Performance budgets — https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Performance_budgets
- Addy Osmani, Start Performance Budgeting (2018) — https://addyosmani.com/blog/performance-budgets/
- Alex Russell, The Performance Inequality Gap, 2026 — https://infrequently.org/2025/11/performance-inequality-gap-2026/
- size-limit README — https://github.com/ai/size-limit (raw: https://raw.githubusercontent.com/ai/size-limit/main/README.md)
- bundlewatch — https://github.com/bundlewatch/bundlewatch · https://raw.githubusercontent.com/bundlewatch/bundlewatch/main/packages/bundlewatch/README.md
- bundlesize README — https://raw.githubusercontent.com/siddharthkp/bundlesize/master/README.md
- webpack performance — https://webpack.js.org/configuration/performance/
- Lighthouse changelog — https://raw.githubusercontent.com/GoogleChrome/lighthouse/main/changelog.md
- Lighthouse CI configuration — https://raw.githubusercontent.com/GoogleChrome/lighthouse-ci/main/docs/configuration.md
- Primer React — https://github.com/primer/react/blob/main/package.json · https://github.com/primer/react/blob/main/.github/workflows/ci.yml · https://github.com/primer/react/blob/main/packages/react/script/get-export-sizes.cjs
- MUI — https://github.com/mui/material-ui/blob/master/test/bundle-size/bundle-size-checker.config.mjs · https://github.com/mui/mui-public/blob/master/packages/bundle-size-checker/README.md
- GOV.UK Frontend — https://github.com/alphagov/govuk-frontend/blob/main/.github/workflows/stats-comment.yml · https://github.com/alphagov/govuk-frontend/blob/main/shared/stats/src/index.mjs · https://github.com/alphagov/govuk-frontend/blob/main/shared/lib/files.js
- TanStack Query — https://github.com/TanStack/query/blob/main/.size-limit.json
- react-hook-form — https://github.com/react-hook-form/react-hook-form/blob/master/package.json
- emotion — https://github.com/emotion-js/emotion/blob/main/package.json
- nanostores · nanoid · PostCSS — 각 레포 `package.json` "size-limit"
- Next.js 16.5.0 문서(설치본) — `node_modules/next/dist/docs/app/guides/upgrading/version-16.md` · `app/guides/package-bundling.md` · `app/api-reference/cli/next.md` · `app/guides/production-checklist.md`
- Next.js 커밋 #83815 — https://app.semanticdiff.com/gh/vercel/next.js/commit/18e7c84af25c69c7807026a9044819ace1780abb
