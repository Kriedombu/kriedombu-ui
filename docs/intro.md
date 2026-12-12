# Introduction

kriedombu-ui는 웹(사용자가 보는 화면)과 어드민(관리자가 보는 화면)이 함께 쓰는 React 디자인 시스템 패키지입니다.
컴포넌트, 페이지 템플릿, 토큰(DTCG), 테마, 컴포지션 린트, 렌더 검사를 한 패키지로 냅니다.
React 19, HeroUI 3, react-aria, Tailwind 4 위에서 동작합니다.

## Design principles

### 1. The system decides, screens follow

화면이 고르는 것은 세 가지뿐입니다.

- 색 값
- 밀도: `compact`, `regular`, `roomy`
- 배치

앱이 컴포넌트에 `className`이나 `style`을 전달해 모양을 오버라이드하면 컴포지션 린트(`no-restyle`)가 막습니다.

### 2. Pick from references, don't invent

| 무엇 | 따르는 것 |
| --- | --- |
| 값 | Radix Themes |
| 쓰는 규칙 | Carbon |
| 동작 | WAI-ARIA APG |
| 접근성 | WCAG 2.2 AA — 컴포넌트마다 테스트([적합성 선언 아님](./support.md#accessibility)) |
| 토큰 형식 | DTCG 2025.10 |

### 3. Rules are enforced in code

컴포지션 린트 16규칙, 렌더 검사, Claude Code 훅이 어긴 곳을 알립니다.
알림마다 고칠 것과 대신 쓸 컴포넌트가 함께 나옵니다.

### 4. Agent-built screens stay consistent

컴포넌트 매니페스트(사용할 때, 속성, 놓일 위치)와 템플릿마다의 정답 예(예제 페이지)를 패키지에 함께 포함합니다.

### 5. Code in the docs actually runs

문서와 가이드의 코드 예는 게이트가 컴파일하고 린트합니다.
[시작하기](./getting-started.md)의 PostCSS, 앱 CSS, 루트 레이아웃 코드는 새 앱에 그대로 넣어 빌드해 봅니다.

## System overview

단계 이름은 Atomic Design을 따릅니다. 아래 단계가 위 단계를 받치고, 맨 위의 검사가 앱의 컴포지션을 봅니다.

| 단계 | 무엇 | 예 |
| --- | --- | --- |
| 기초 | 토큰, 색 역할, 테마, 글꼴 Pretendard | `kriedombu-ui/tokens.json`, `kriedombu-ui/theme` |
| 원자 | 더 나누지 않는 컴포넌트 | `Button`, `StatusBadge`, `Photo` |
| 분자 | 원자 몇 개를 묶은 컴포넌트 | `Field`, `SegmentedControl`, `ProductCard` |
| 유기체 | 화면의 한 덩어리 | `DataTable`, `ConfirmDialog`, `SideNav` |
| 템플릿(템플릿) | 셸 템플릿 3개, 페이지 템플릿 7개 | `SiteFrame`, `AdminFrame`, `ListPage`, `DetailPage` |
| 페이지 | 앱이 템플릿에 데이터를 넣어 만듦 | 데모 앱의 샘플 화면, 예제 페이지 |
| 검사 | 컴포지션 린트, 컴포지션 검사, 렌더 검사, Claude Code 훅 | `kriedombu-ui/eslint`, `kriedombu-ui check`, `render` |

- 토큰은 크기, 간격, radius, 모션을 담습니다.
- 테마는 시드 색 하나로 라이트와 다크를 함께 만듭니다.
- 템플릿은 영역 이름이 닫혀 있고 데이터만 받습니다.
- 배치(`Stack`, `Row`, `Columns`, `Split`, `CardGrid`)도 컴포넌트입니다. 간격과 열 나눔은 부모 컴포넌트가 열거형으로 쥐고, 앱은 margin이나 직접 짠 그리드를 쓰지 않습니다.

## Scale

2026-12-09에 측정한 값입니다.

| 무엇 | 수 |
| --- | --- |
| 진입점 | 12 |
| 내보낸 컴포넌트 | 204 (속성 1,964) |
| 훅 / 함수 | 22 / 32 |
| 토큰 / 색 역할 | 87 / 84 |
| 데모 앱 컴포넌트 목록 | 135 (원자 41, 분자 47, 유기체 37, 템플릿 10) |
| 템플릿 / 예제 페이지 | 10 (셸 3, 페이지 7) / 10 |
| 컴포지션 린트 규칙 | 16 |
| 컴포넌트 매니페스트 | 204 |
| 브라우저 컴포넌트 테스트 | 엔진마다 2,244건 (chromium, firefox, webkit) |
| 스크린샷 비교 조각 | 12,128장 — 컴포넌트 페이지 135개를 섹션(조각) 758개로 나눠 16조합(테마 4 × 너비 2 × radius 2)으로 찍은 수 |
| 게이트 단계 | 49 |

## Glossary

| 용어 | 업계 용어 | 뜻 |
| --- | --- | --- |
| 템플릿 | template | 영역 이름이 닫힌 페이지 레이아웃. 앱 전체를 감싸는 셸 템플릿과 화면 하나를 맡는 페이지 템플릿이 있습니다 |
| 예제 페이지 | example page | 템플릿마다 하나씩 둔 정답 예 페이지. 패키지 `dist/examples/`와 데모 앱 `/examples/<템플릿>`에 있습니다 |
| 패널 | panel | 테두리와 바탕이 있는 서피스 하나(`Panel`) |
| 서피스 안 서피스 | nested surface | 패널 안에 또 패널(카드 안 카드). 렌더 검사가 잡습니다 |
| 셀, 슬롯 | cell, slot | 그리드나 나눔의 한 위치 |
| variant | variant | 같은 컴포넌트의 모양 종류(`cardVariant` 등) |
| 밴드 | band | 화면 너비 끝까지 닿는 가로 영역(헤더 밴드, 첫 화면 밴드) |
| 억제 목록 | escape-hatch ledger | 린트를 이유와 함께 억제한 위치(`kui-allow`)의 목록과 수 |
