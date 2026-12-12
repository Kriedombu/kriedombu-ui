# 제약된 컴포지션(constrained composition): 페이지 템플릿 · 이름 붙은 슬롯 · 패턴 대 자유 컴포지션, 닫힌 컴포넌트 API

> 조사일 2026-12-03. 인용문은 원문(영어) 그대로 두었다. 2022년 이전 자료는 줄마다 연도를 적었다.
> 맥락: React 19 / Next 16 · react-aria · HeroUI 위의 디자인 시스템 패키지(Atomic Design 단계). 앱을 만드는 AI 에이전트가 레이아웃 조각을 직접 짜고 스타일을 덮어쓰는 문제.

## 1. 페이지 단위 템플릿 · 레이아웃을 이름 붙은 슬롯(region)으로 내놓는 시스템과, 그 슬롯을 어떻게 타입 · 제약하는가

### Takeaway
큰 디자인 시스템은 대부분 페이지 레이아웃을 「이름 붙은 영역 + 열거형 크기 · 간격 값」으로 내놓는다. 가장 강하게 닫힌 예는 Shopify Polaris 웹 컴포넌트 `s-page`(슬롯마다 들어갈 수 있는 컴포넌트 종류와 개수까지 제한)와 Salesforce Lightning 템플릿(영역 선언 + 정해진 너비 값 + 최대 25영역)이고, Primer · Atlassian은 영역 이름과 순서 · 크기 프리셋을 고정하되 영역 안 내용은 열어 둔다.

### Cited Findings
- **Primer `PageLayout`**: 영역은 `Header` · `Content` · `Pane` · `Footer` · `Sidebar`. 크기 · 간격은 모두 열거형이다 — 루트 `containerWidth: 'full' | 'medium' | 'large' | 'xlarge'`, `padding` · `rowGap` · `columnGap: 'none' | 'condensed' | 'normal'`, `Content width: 'full' | 'medium' | 'large' | 'xlarge'`, `Sidebar width: 'small' | 'medium' | 'large' | { min, max, default }`, `divider: 'none' | 'line' | { narrow?, regular?, wide? }`, `Pane position: 'end' | 'start' | {…breakpoints}`. `Content`는 기본 `as='main'`. Pane은 「content 옆에만 놓는 보조 내용」, Sidebar는 「header · content · footer 전체 높이를 따라가는 열」로 구분 — [Primer PageLayout](https://primer.style/product/components/page-layout/)
- **Shopify Polaris 웹 컴포넌트 `s-page`**: 슬롯 `aside` · `breadcrumb-actions` · `children` · `primary-action` · `secondary-actions` · `supplemental-start`. 슬롯이 받는 컴포넌트를 제한한다 — `primary-action`은 "Only accepts a single button with a `variant` of `primary`", `secondary-actions`는 "Only accepts button group and button components with a `variant` of `secondary` or `auto`", `breadcrumb-actions`는 "Only accepts link components". `inlineSize`는 `"small" | "base" | "large"`만, `aside`는 `inlineSize="base"`일 때만 그려진다. 지침: 주요 액션 1개 이하 · 보조 동작 3개 이하, 동작을 페이지 아래에 두지 않는다 — [Shopify s-page](https://shopify.dev/docs/api/app-home/polaris-web-components/layout-and-structure/page)
- Polaris React의 옛 `Layout.Section variant="oneThird"`는 새 `s-page`의 `slot="aside"`로 옮기라고 안내한다(자유 열 비율 → 이름 붙은 슬롯) · annotated section은 `s-grid`로 만든다 — [Shopify 이전 안내](https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react/layout)
- 옛 Polaris `Layout`은 `oneHalf` · `oneThird` 변형과 annotated layout을 두었고 "Annotated layouts should be used on their own and only on settings pages" — [Polaris Layout README v9.14.0](https://unpkg.com/@shopify/polaris@9.14.0/src/components/Layout/README.md), [v4.7.3](https://app.unpkg.com/@shopify/polaris@4.7.3/files/docs/components/Layout/README.md)
- **Atlassian `@atlaskit/navigation-system`**(옛 `@atlaskit/page-layout` 대체): 슬롯 `TopNav` · `SideNav` · `Main` · `Panel` 등. 옛 `LeftPanel`은 대응 없음 — 내비는 SideNav, 보조 내용은 Panel로 — [이전 안내](https://atlassian.design/components/navigation-system/migration-guide), [jsdelivr 버전](https://cdn.jsdelivr.net/npm/@atlaskit/navigation-system@9.4.2/constellation/index/migration-guide.mdx)
- Atlassian 레이아웃 슬롯은 루트의 직접 자식으로 고정 순서(banner, top nav, side nav, main, aside, panel)를 지켜야 하고, 이 순서가 탭 순서 · 화면 읽기 순서 · 건너뛰기 링크 순서를 정한다. 슬롯이 랜드마크 역할을 자동으로 붙이므로 안에서 중복하지 않는다 — [navigation-system layout usage v9.2.1](https://cdn.jsdelivr.net/npm/@atlaskit/navigation-system@9.2.1/constellation/layout/usage.mdx)
- **Salesforce Lightning 페이지 템플릿**: 영역마다 `Aura.Component[]` 속성을 두고, 디자인 파일에 `flexipage:template` 안 `flexipage:region`으로 선언해야 영역으로 인정된다. 영역마다 `defaultWidth`(Small · Medium · Large · Xlarge만)가 필수, `flexipage:formfactor`로 기기별 너비. 템플릿은 영역 최대 25개, 템플릿을 바꿀 때 영역 순서가 내용 이전 대응을 정한다. 스크롤 영역 · 사용자 배경 스타일을 피하라 — [Create a Custom Lightning Page Template](https://developer.salesforce.com/docs/platform/aura-platform/guide/components-config-for-app-builder-template-component.html), [Best Practices](https://developer.salesforce.com/docs/platform/aura-platform/guide/components-config-for-app-builder-template-component-tips.html)
- **SAP Fiori floorplan**: List Report는 dynamic page 기반으로 header 영역 + content 영역. Object Page는 dynamic page header(필수) · 내비 바(선택) · content 영역(필수). 「여러 객체 = List Report, 한 객체 관리 = Object Page」로 고르는 안내 페이지가 따로 있다 — [List Report](https://www.sap.com/design-system/fiori-design-web/v1-148/page-types/floorplans/list-report-floorplan-sap-fiori-element/usage), [Object Page](https://www.sap.com/design-system/fiori-design-web/v1-142/page-types/floorplans/object-page/usage), [When to Use Which Floorplan](https://www.sap.com/design-system/fiori-design-web/v1-145/page-types/floorplans/when-to-use-which-floorplan)
- **Material 3 canonical layouts**: list-detail · supporting pane · feed 셋. Compose는 `ListDetailPaneScaffold` · `SupportingPaneScaffold`로 창 크기 등급(window size class)에 따라 창(pane) 논리를 자동 처리. supporting pane은 넓은 너비에서 주 70% · 보조 30% 권고 — [Android canonical layouts](https://developer.android.com/develop/ui/compose/layouts/adaptive/canonical-layouts)

### Inferences
- 공통 패턴: (a) 영역 이름은 닫혀 있다, (b) 크기 · 간격은 토큰 열거형, (c) 영역 순서가 접근성(랜드마크 · 탭 순서)까지 정한다. 슬롯 내용 제한은 시스템마다 다른데, Polaris `s-page`가 「슬롯이 받는 컴포넌트 종류 · variant · 개수」까지 닫아 가장 강하다.
- kriedombu-ui에 옮기면: `PageTemplate`(또는 floorplan 이름 셋 정도 — 목록 · 상세 · 설정) 각각을 `header` · `primaryAction` · `aside` 같은 이름 있는 prop으로 받고, 너비 · 간격은 열거형만 받는 형태가 업계 관례와 맞는다. 「어느 템플릿을 쓸지」 고르는 안내 페이지(Fiori의 When to Use Which)도 같이 있어야 에이전트가 고를 근거가 된다.

### Gaps
- Carbon UI Shell의 영역 · 타입은 이번에 원문을 열지 못했다(확인 못 함).
- Polaris `s-page`가 슬롯 제한(「primary 버튼 하나만」)을 런타임에서 막는지, 문서 규칙일 뿐인지는 문서에 적혀 있지 않다.

## 2. 닫힌 API: className · style을 막거나 없앤 시스템이 쓴 이유, 토큰만 받는 prop 타입

### Takeaway
Braid(className · style 금지, Box만 예외), Atlassian(xcss — 토큰만 · 중첩 선택자 금지 · className 린트 금지), Spectrum 2(`styles`는 배치 · 여백 · 크기만, 색 · 안쪽 여백은 불가, `UNSAFE_` 접두사 탈출구), Panda(`strictTokens`)가 「값은 토큰, 덮어쓰기는 막고, 탈출구는 이름으로 드러낸다」는 같은 방향이다. Primer는 반대로 `sx`를 없애고 `className` + CSS Modules로 갔는데, 이유는 드리프트가 아니라 성능 · styled-components 종료다.

### Cited Findings
- **Braid**: "Components don't allow style overrides via `className` and `style` props." 이유: 디자인 시스템의 누락 기능이 우회책에 묻히지 않고 드러나게 하려고("to ensure that gaps in the design system are surfaced, rather than encouraging consumers to constantly apply workarounds"). 최하위 원시 컴포넌트 `Box`만 예외이고, Box를 자주 쓰게 되면 `#braid-support`에 알려 원인을 고치게 한다 — [Braid Style Guide Migration](https://github.com/okonet/braid-design-system/blob/master/docs/Style%20Guide%20Migration.md), [Braid Development Workflow](https://seek-oss.github.io/braid-design-system/guides/development-workflow)
- **Atlassian xcss**: 값은 "strongly-typed values generated from design token definitions"이고 토큰이 맞는 속성에만 들어간다(`space.200`은 padding엔 되고 color엔 안 됨 — 타입 오류). "Selectors cannot be nested or target elements beyond the element on which styles are applied" — 어기면 타입 오류. 이유: "prevent the misapplication of tokens to the wrong properties", 중첩 제한은 "encourage better component encapsulation, reduce side-effects". xcss는 `className` · `css`에 직접 넣을 수 없다. 같은 페이지에 "We are planning on deprecating XCSS"라며 `@atlaskit/css`를 권한다. 문서화된 UNSAFE 탈출구는 없고 대신 ESLint 플러그인(`@atlaskit/eslint-plugin-design-system`, `@atlaskit/eslint-plugin-ui-styling-standard`)을 켜라고 한다 — [xcss usage (primitives 22.7.1)](https://app.unpkg.com/@atlaskit/primitives@22.7.1/files/constellation/xcss/usage.mdx)
- Atlassian은 시간이 갈수록 타입을 더 좁혔다 — 변경 기록에 borderRadius xcss · cssMap 타입이 토큰 · 0 · "inherit"만 받게, font 속성이 토큰과 전역값만 받게 바뀐 항목이 있다(검색 요약 기준) — [@atlaskit/primitives CHANGELOG](https://unpkg.com/@atlaskit/primitives@22.7.1/CHANGELOG.md), [@atlaskit/css CHANGELOG](https://cdn.jsdelivr.net/npm/@atlaskit/css@0.19.4/CHANGELOG.md). `no-classname-prop` 린트 규칙이 있고 xcss와 함께 쓸 땐 명시적 비활성 주석을 단다 — [atlassian.design/components/css](https://atlassian.design/components/css)
- **Primer React v38**(2025-10-27): "The `sx` prop is no longer supported. You can style components by providing a `className` and using CSS Modules." 이유는 "the end-of-life library styled-components" 의존 제거와 번들 · 렌더 성능 — [Primer React v38 Release](https://github.com/primer/react/discussions/7086). 이행 중엔 `@primer/styled-react`가 `sx`를 감싸 주되 각 컴포넌트가 기본으로 deprecated 표시 — [@primer/styled-react README](https://cdn.jsdelivr.net/npm/@primer/styled-react@1.0.8/README.md)
- **React Spectrum 2**: "The `styles` prop accepts a limited set of CSS properties, including layout, spacing, sizing, and positioning" (width · minWidth · maxWidth · flexGrow · flexShrink · flexBasis · margin · inset · grid · position · visibility). "Other styles such as colors and internal padding cannot be customized within Spectrum components." — [Spectrum styling](https://react-spectrum.adobe.com/styling). `UNSAFE_className` · `UNSAFE_style`은 "last-resort escape hatches" — [S2 styling(beta)](https://react-spectrum.adobe.com/beta/s2/styling.html), [@react-types/shared style.d.ts](https://cdn.jsdelivr.net/npm/@react-types/shared@3.33.1/src/style.d.ts). Adobe가 공개한 감사(audit) 스킬은 `UNSAFE_style` · `UNSAFE_className`을 높은 심각도 발견으로 다루고 grep으로 찾는다 — [Spectrum audit Check 03 — Styling](https://react-spectrum.adobe.com/.well-known/skills/spectrum-audit/references/checks/03-styling.md)
- **Panda CSS**: `strictTokens`를 켜면 "you can only use token values in your styles"(토큰이 정의된 속성만 — `content` 같은 속성은 무관). `strictPropertyValues`는 정해진 값 목록이 있는 속성에서 틀린 값(`display: 'abc'`)을 오류로. 둘 다 켜도 `[xxx]` 억제 문법으로 원시 값을 쓸 수 있다 — [Panda writing styles](https://panda-css.com/docs/concepts/writing-styles)
- **StyleX**: `StyleXStyles`는 기본으로 아무 스타일이나 받지만 타입 인자로 허용 속성 · 값을 좁힐 수 있다(예: `StyleXStyles<{ marginTop: 0 | 4 | 8 | 16 }>`), `StyleXStylesWithout<>`는 금지 목록, `StaticStyles`는 동적 스타일 금지 — [StyleX static types](https://stylex-hs9ee6no3-fbopensource.vercel.app/docs/learn/static-types), [StyleXStylesWithout](https://stylex-55hftwk1l-fbopensource.vercel.app/docs/api/types/StyleXStylesWithout) (주의: vercel 미리보기 배포 버전, 공식 stylexjs.com과 대조 못 함)
- **vanilla-extract sprinkles**: `defineProperties`에 값을 객체(이름 → 값) 또는 테마 계약 변수(`paddingTop: vars.space`)로 주면 생성된 함수가 그 키만 받는다 — [@vanilla-extract/sprinkles](https://npmjs.com/package/@vanilla-extract/sprinkles), [LogRocket 해설](https://blog.logrocket.com/build-type-safe-version-tailwind-css-sprinkles)

### Inferences
- 닫는 근거는 두 가지다: ① 드리프트 · 누락 기능 드러내기(Braid · Atlassian · Spectrum), ② 성능 · 도구(Primer). Primer 사례는 「className을 연다」가 아니라 「런타임 CSS-in-JS를 버린다」는 결정이라 닫힌 API 반대 근거로 쓰기 어렵다.
- 「바깥 배치(margin · 너비 · grid 위치)는 열고, 안쪽 모양(색 · 안쪽 여백 · 글꼴)은 닫는다」는 Spectrum 선은 kriedombu-ui 원칙 1(「잎은 컴포넌트 모양을 덮지 않는다」)과 그대로 맞는다. HeroUI 위 컴포넌트에서 `className`을 타입에서 빼고 `layout`(margin · flex · grid 위치만, 토큰 열거형) prop 하나만 두는 형태가 업계 선례에 가장 가깝다.
- 타입만으로는 우회(`as any`, 감싼 div에 className)가 남으므로 Atlassian처럼 린트 규칙 + 탈출구 grep 감사(Adobe 감사 스킬)를 같이 두는 것이 관례다.

### Gaps
- Chakra v3 recipes, Tamagui 토큰 제약은 이번에 원문을 확인하지 못했다.
- Braid · Atlassian이 닫은 뒤 드리프트가 얼마나 줄었는지 숫자로 낸 자료는 찾지 못했다.

## 3. Panda CSS recipes · slot recipes · patterns가 컴포지션을 어떻게 제약하나

### Takeaway
Panda slot recipe(`sva`)는 컴포넌트의 부분(slot) 이름을 타입으로 고정하고 「variant 값만」 받게 해서, 호출하는 쪽이 `css` · `className`을 전달할 길을 막는다. 모양의 경우의 수를 recipe 정의(시스템 쪽)로 모은다.

### Cited Findings
- `slots`는 타입상 필수이고, 오타는 조용히 새 slot이 되지 않고 타입 오류가 된다. `base`와 variant 값은 "per slot", 조합 스타일은 `compoundVariants`로 — [Panda slot recipes](https://panda-css.com/docs/concepts/slot-recipes)
- "`card()` does not take `css` or `className`." 덧붙이려면 `card.raw()`나 slot recipe context를 써야 한다. "Do not wrap a slot recipe with `styled()`." `sva`는 반응형 variant prop을 받지 않는다 — [Panda slot recipes](https://panda-css.com/docs/concepts/slot-recipes)
- 여러 앱 · 프리셋이 공유하는 recipe는 `defineSlotRecipe`(config recipe)로 — [Panda slot recipes](https://panda-css.com/docs/concepts/slot-recipes)

### Inferences
- HeroUI v3 / tailwind-variants의 `slots` + `variants`가 같은 패턴이다. 컴포넌트 공개 API를 「variant 열거형 + 이름 있는 slot 내용」으로만 두면 Panda recipe와 같은 제약을 React 쪽에서 얻는다.

### Gaps
- Panda의 레이아웃 「patterns」(Stack · Grid 등)가 토큰만 받도록 강제하는지는 이번에 원문을 열지 못했다.

## 4. 서버 주도 UI · 스키마 주도 컴포지션: 생성기가 닫힌 컴포넌트 · 슬롯 집합에서 고르는 구조와 보고된 이점

### Takeaway
Airbnb Ghost Platform(2021), Google A2UI(2025-12), Vercel json-render, Vercel AI SDK 생성형 UI는 모두 「생성기(서버나 LLM)는 마크업을 쓰지 않고, 클라이언트가 가진 컴포넌트 목록(catalog)에서 고르고 이름 있는 슬롯(placement · children id)에 꽂는다」는 같은 구조다. 보고된 이점은 보안(코드가 아니라 데이터) · 일관성 · 점진 렌더링이고, 실패율 같은 정량 수치는 찾지 못했다.

### Cited Findings
- **Airbnb Ghost Platform**(2021 — 범위 밖 연도지만 원형): 요소는 셋 — "sections, which are independent groups of related UI components; screens, which define where and how sections will appear; and actions". 예시 `SingleColumnLayout`은 placement `nav`(섹션 1개) · `main`(여럿) · `floatingFooter`(1개). 화면은 `LayoutsPerFormFactor`로 기기별 레이아웃. GraphQL(Viaduct)이 "strongly typed models across all platforms"를 준다. 이점: 백엔드가 "the data and how that data is displayed across all clients at the same time"을 통제, 렌더링 표준화 — [InfoQ 2021](https://www.infoq.com/news/2021/07/airbnb-server-driven-ui), 원문 [Airbnb Engineering](https://medium.com/airbnb-engineering/a-deep-dive-into-airbnbs-server-driven-ui-system-842244c5f5)(403으로 직접 못 엶)
- **Google A2UI**(발표 2025-12-15): "A2UI is a _declarative_ data format, not executable code." 목표 "safe like data, but expressive like code". "Running arbitrary code generated by an LLM may present a significant security risk." 클라이언트는 "trusted, pre-approved UI components" 목록을 갖고 에이전트는 "can only request to render components from that catalog"; "the client retains full control over styling and security". 구조는 "a flat list of components with ID references which is easy for LLMs to generate incrementally" → 점진 렌더링 — [Introducing A2UI](https://developers.googleblog.com/en/introducing-a2ui-an-open-project-for-agent-driven-interfaces/)
- A2UI 카탈로그는 basic(디자인 시스템 중립 원시 컴포넌트 — 레이아웃 · 동작 · 입력)과 Material 둘. 카탈로그 스키마는 프로토콜 버전에 묶인다 — [A2UI component gallery](https://docs.cloud.google.com/gemini/enterprise/docs/a2ui-agents/a2ui-component-gallery-reference), [Android A2UI renderer](https://developer.android.com/develop/ui/compose/agentic). Gemini Enterprise는 에이전트에 자기 A2UI 카탈로그(렌더할 줄 아는 컴포넌트 목록)를 보낸다 — [Google Cloud 안내](https://cloud.google.com/blog/topics/developers-practitioners/guide-to-gemini-enterprise-and-a2ui-integration). A2UI 1.0 발표 — [A2UI 1.0](https://developers.googleblog.com/en/a2ui-1-0-generative-ui). Lynx 문서: A2UI는 모델이 UI 코드를 자유롭게 쓰지 않고 허가된 범위 안에서 구성하게 한다 — [Lynx A2UI](https://lynxjs.org/next/react/genui/a2ui)
- **Vercel json-render**: "AI can only use components in your catalog", "You set the guardrails, AI generates within them", "JSON output matches your schema, every time". 컴포넌트 props는 zod 스키마, 동작(action)도 카탈로그에 선언, `catalog.prompt()`가 컴포넌트 설명 · prop 스키마로 시스템 프롬프트를 만든다. spec은 `root` + `elements` 맵(각 요소 `type` · `props` · `children` id 배열)의 플랫 형식, Next 예시는 레이아웃 안 `Slot` 요소로 페이지 내용 위치를 표시. 안정성 주장에 벤치마크 · 실패율 수치는 없다 — [json-render README](https://cdn.jsdelivr.net/gh/vercel-labs/json-render@main/README.md), [GitHub](https://github.com/vercel-labs/json-render), [InfoQ 2026-03](https://www.infoq.com/news/2026/03/vercel-json-render)
- **Vercel AI SDK 생성형 UI**: 모델은 도구(tool)를 호출하고, 앱이 도구 결과마다 어떤 React 컴포넌트를 그릴지 정한다(WeatherCard 등) — UI는 개발자 코드에 남는다. 문서의 근거는 사용자 경험 · 디버깅("help identify and debug where the model reasoned incorrectly") · 유지보수이고 「reliability」라는 말은 쓰지 않는다 — [Rendering UI with language models](https://app.unpkg.com/ai@7.0.173/files/docs/06-advanced/07-rendering-ui-with-language-models.mdx), [Generative UI](https://app.unpkg.com/ai@7.0.173/files/docs/04-ai-sdk-ui/04-generative-user-interfaces.mdx). AI SDK RSC(`streamUI`)는 실험적이며 운영엔 AI SDK UI를 권한다 — [streamUI reference](https://sdk.vercel.ai/docs/reference/ai-sdk-rsc/stream-ui)
- **Lyft**: 서버 주도 UI 프레임워크 팀이 Compose를 채택, 내부 UI 템플릿 Lyft Product Language로 Android · iOS · 웹이 한 디자인 시스템을 쓴다(2022) — [Android Developers Blog](https://android-developers.googleblog.com/2022/10/lyft-reduced-their-code-for-ui-components-using-jetpack-compose.html). iOS Live Activities를 완전 서버 주도로 만들며 RichText · 진행 바 같은 컴포넌트를 두고 protobuf로 페이로드를 줄였다 — [InfoQ 2024](https://www.infoq.com/news/2024/04/lyft-live-activities-ios)

### Inferences
- 공통 패턴은 「카탈로그(닫힌 컴포넌트 집합, props 스키마) + 플랫 트리(id 참조로 자식 · 슬롯 표시) + 렌더러가 스타일을 쥔다」. 스타일 결정권이 생성기에 없다는 점이 kriedombu-ui의 「에이전트가 스타일을 덮어씀」 문제를 구조적으로 없애는 지점이다.
- 코드를 생성하는 에이전트(JSX를 쓰는 경우)에도 같은 효과를 얻으려면, JSON 렌더러로 바꾸지 않더라도 「템플릿 + 슬롯 prop + variant 열거형」만 노출된 공개 API + className 금지 린트로 TSX가 사실상 카탈로그 선택이 되게 만들 수 있다(추정 — 이 방식을 정량 평가한 자료는 못 찾음).

### Gaps
- A2UI · json-render · Airbnb 어느 쪽도 「자유 마크업 대비 실패 · 드리프트가 몇 % 줄었다」는 정량 결과를 내지 않았다. 안정성 이점은 주장(정성)이다.
- Spotify SDUI 1차 자료는 이번에 찾지 못했다. Airbnb GP의 2022년 이후 변화도 찾지 못했다.

## 5. 대가: 유연성 손실, 탈출구 요구, 정당한 예외를 처리하는 방식

### Takeaway
시스템들은 탈출구를 없애기보다 「이름으로 드러나게(UNSAFE_ · `[xxx]` · 린트 비활성 주석)」 남기고, 탈출구를 쓰는 일을 시스템 누락 기능 신호로 회수한다(Braid는 지원 채널 보고, Adobe는 감사 grep). Shopify처럼 템플릿이 바뀌면 옛 자유 변형(oneThird)을 슬롯으로 옮기는 이전 비용이 생긴다.

### Cited Findings
- Braid: Box를 자꾸 쓰게 되면 `#braid-support`에 알려 원인 설계 문제를 고친다 — 탈출구 사용 = 누락 기능 보고 — [Braid Style Guide Migration](https://github.com/okonet/braid-design-system/blob/master/docs/Style%20Guide%20Migration.md). 사용자 스타일은 vanilla-extract로 Braid atoms와 합성(`composeStyles`) — [Braid Development Workflow](https://seek-oss.github.io/braid-design-system/guides/development-workflow)
- Spectrum: `UNSAFE_className` · `UNSAFE_style`은 마지막 수단, 직접 컴포넌트가 필요하면 React Aria Components + `style` 매크로로 새로 만든다(매크로는 S2 토큰을 쓴다). 가상 요소 · 복잡한 선택자 · `@keyframes`는 `css` 매크로 — [S2 styling](https://react-spectrum.adobe.com/beta/s2/styling.html), [Creating Custom Components](https://react-spectrum.adobe.com/.well-known/skills/react-spectrum-s2/references/guides/creating-custom-components.md)
- Panda: 엄격 모드에서도 `[xxx]` 문법이 탈출구 — [Panda writing styles](https://panda-css.com/docs/concepts/writing-styles)
- Atlassian: className은 린트 규칙으로 막고, 필요한 곳은 비활성 주석을 명시적으로 단다 — [atlassian.design/components/css](https://atlassian.design/components/css). xcss 자체는 버전을 거듭하며 `@atlaskit/css`로 넘어가는 중(「deprecating XCSS」) — 닫힌 API도 갈아타는 비용이 있다 — [xcss usage](https://app.unpkg.com/@atlaskit/primitives@22.7.1/files/constellation/xcss/usage.mdx)
- Primer: `sx`를 없애며 이행 패키지(`@primer/styled-react`) · VS Code 확장 · 내부 codemod를 함께 냈다 — [Primer 이전 안내](https://primer.style/product/primitives/migrating/), [@primer/styled-react](https://cdn.jsdelivr.net/npm/@primer/styled-react@1.0.8/README.md)
- Salesforce: 템플릿을 바꿀 때 영역 순서로 내용을 옮긴다 — 템플릿 간 이동 규칙이 있어야 고정 영역의 대가가 줄어든다 — [Lightning template best practices](https://developer.salesforce.com/docs/platform/aura-platform/guide/components-config-for-app-builder-template-component-tips.html)
- Polaris `s-page`: `aside`는 `inlineSize="base"`에서만 보인다 — 슬롯 조합 자체에 규칙이 걸린다(유연성 손실의 예) — [Shopify s-page](https://shopify.dev/docs/api/app-home/polaris-web-components/layout-and-structure/page)

### Inferences
- 관례적 예외 처리 = ① 접두사 · 문법으로 눈에 띄는 탈출구, ② 그것을 세는 정적 검사 · 감사, ③ 반복되면 시스템에 새 variant · 템플릿을 올리는 경로. kriedombu-ui에서는 탈출구를 쓴 줄을 `docs/platform-notes.md` 같은 장부와 게이트 검사(예: 기존 `check:overrides`)로 세는 것이 같은 패턴이다.

### Gaps
- 공식 「RFC로 새 variant를 요청」하는 절차 문서(예: Primer · Atlassian 기여 절차)는 이번에 원문을 확인하지 못했다.
- 닫은 API 때문에 이탈(자체 컴포넌트 재작성)이 늘었다는 정량 자료는 찾지 못했다.

## 6. 템플릿과 Atomic Design의 templates · pages 단계, Brad Frost의 2024-2026 AI 관련 글

### Takeaway
Atomic Design에서 template은 「컴포넌트를 레이아웃에 놓아 내용 구조를 드러내는 뼈대」, page는 「진짜 내용을 넣은 template의 사례 — 시스템 검증용」이다. 그러니 「슬롯 있는 페이지 템플릿」은 Frost의 templates 단계 정의와 정확히 겹친다. Frost의 2025-12 글은 AI를 디자인 시스템 컴포넌트에 「일부러 묶어 두는(deliberately constrained)」 것을 핵심으로 든다.

### Cited Findings
- "Templates are page-level objects that place components into a layout and articulate the design's underlying content structure." / templates는 "focus on the page's underlying content structure rather than the page's final content." — [Atomic Design ch.2](https://atomicdesign.bradfrost.com/chapter-2/) (책 2016)
- "Pages are specific instances of templates that show what a UI looks like with real representative content in place." / "pages are essential for testing the effectiveness of the underlying design system" — [Atomic Design ch.2](https://atomicdesign.bradfrost.com/chapter-2/)
- Brad Frost, 「Agentic Design Systems in 2026」(2025-12-16): DS+AI 협업에서 "the AI is deliberately constrained to using the high-quality design system materials"; 비개발자가 말로 기능을 설명하면 디자인 시스템의 "production-grade foundations"로 만들어진다; 제약 없는 vibe coding과 대비 — [bradfrost.com](https://bradfrost.com/blog/post/agentic-design-systems-in-2026/)
- 같은 제목의 Storybook(Dominic Nguyen)과의 대담 요약(2차 자료): 에이전트가 기존 패턴을 무시하고 자기 것을 만드는 문제, 테스트 실패를 에이전트에게 되돌려 고치게 하는 고리, MCP 서버가 컴포넌트 정보를 JSON으로 노출 — [videohighlight 요약](https://videohighlight.com/v/Vg78K3t9KYc), [bradfrost.com 링크 글](https://bradfrost.com/blog/link/agentic-design-systems-in-2026-with-brad-frost/) (원 대본 · 슬라이드는 못 찾음 — 2차 요약이라 신뢰 낮음)
- Frost의 AI & Design Systems 강좌 · 태그 글 모음 — [ai and design systems 태그](https://bradfrost.com/blog/tag/ai-and-design-systems/), [강좌 완료 글](https://bradfrost.com/blog/post/our-ai-design-systems-course-is-complete/)

### Inferences
- Atomic Design 단계에 맞추면: 에이전트가 구성하는 단위를 organisms가 아니라 templates로 올리고(슬롯 = 템플릿이 드러내는 「내용 구조」), 앱이 만드는 것은 pages(템플릿 + 실제 내용)뿐이게 하는 것이 Frost 정의와 일치한다. 데모 앱의 페이지는 Frost 말대로 「템플릿이 버티는지 테스트하는 자리」가 된다.
- Frost 2025-12 글의 「deliberately constrained」는 2 · 4절의 닫힌 카탈로그 방향과 같은 주장이지만, 그는 템플릿 · 슬롯이라는 구체 기법은 말하지 않았다(본문 확인 기준).

### Gaps
- Frost의 1차 글에서 templates 단계와 AI 에이전트를 직접 잇는 문장은 찾지 못했다. 대담의 「패턴 무시 · 테스트 되먹임」 부분은 2차 요약뿐이다.
