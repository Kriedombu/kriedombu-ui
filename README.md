# kriedombu-ui

**디자인 규칙을 정해 두는 데서 끝나지 않고, 코드로 지키게 하는 React 디자인 시스템입니다.**

[![gate](https://github.com/Kriedombu/kriedombu-ui/actions/workflows/gate.yml/badge.svg)](https://github.com/Kriedombu/kriedombu-ui/actions/workflows/gate.yml)
[![version v0.7.0](https://img.shields.io/badge/version-v0.7.0-2f6feb)](https://github.com/Kriedombu/kriedombu-ui/releases)
[![license MIT](https://img.shields.io/badge/license-MIT-3fa34d)](./LICENSE)

[![WCAG 2.2 AA target](https://img.shields.io/badge/WCAG%202.2-AA%20target-6f42c1)](./docs/support.md#accessibility)
[![screen readers NVDA · VoiceOver](https://img.shields.io/badge/screen%20readers-NVDA%20%C2%B7%20VoiceOver-6f42c1)](./docs/support.md#screen-readers)
[![React 19 · Next 16 · HeroUI 3 · Tailwind 4](https://img.shields.io/badge/React%2019%20%C2%B7%20Next%2016-HeroUI%203%20%C2%B7%20Tailwind%204-087ea4?logo=react&logoColor=white)](./docs/getting-started.md#requirements)
[![tested chromium · firefox · webkit](https://img.shields.io/badge/tested-chromium%20%C2%B7%20firefox%20%C2%B7%20webkit-2d7d9a)](./docs/support.md#browsers)
[![tokens W3C DTCG 2025.10](https://img.shields.io/badge/tokens-W3C%20DTCG%202025.10-e36209)](./docs/api.md#entry-points)
[![AI agents manifest · lint · hooks](https://img.shields.io/badge/AI%20agents-manifest%20%C2%B7%20lint%20%C2%B7%20hooks-cc785c?logo=claude&logoColor=white)](./docs/ai-agents.md)

웹(사용자가 보는 화면)과 어드민(관리자가 보는 화면)이 함께 쓰는 컴포넌트, 페이지 틀, 토큰을 담은 패키지입니다.
규칙을 문서에만 두지 않고 조립 린트, 렌더 검사, Claude Code 훅으로 지키게 합니다.
사람이 조립하든 AI 에이전트가 조립하든 같은 규칙 안에서 화면이 만들어집니다.

- **화면은 고르기만 합니다.** 화면이 정하는 것은 색, 밀도, 배치뿐입니다. 컴포넌트 모양을 덮으면 린트가 막습니다.
- **페이지는 틀에서 시작합니다.** 셸 틀 3개와 페이지 틀 7개가 영역을 정해 두고, 앱은 데이터만 넣습니다.
- **에이전트도 같은 규칙을 읽습니다.** 컴포넌트 매니페스트와 틀마다의 정답 예 페이지가 패키지에 함께 실립니다.

## Documentation

- [Introduction](./docs/intro.md) — 설계 원칙, 시스템 구성, 규모, 이 문서의 낱말
- [Getting started](./docs/getting-started.md) — 요구 환경, 설치, 앱 설정
- [Composition](./docs/composition.md) — 간격, 카드 그리드, 칸 나눔
- [Templates](./docs/templates.md) — 셸 틀과 페이지 틀 10개
- [Theming](./docs/theming.md) — 내 테마, 스코프, UI 문구
- [Lint and checks](./docs/checks.md) — 조립 린트, 조립 검사, 렌더 검사
- [AI agents](./docs/ai-agents.md) — 매니페스트, 황금 페이지, Claude Code 훅
- [API](./docs/api.md) — 진입점, 보조 이름, 명령
- [Support](./docs/support.md) — 접근성, 브라우저, 버전 약속
- [Changelog](./CHANGELOG.md)
- [Developing this repo](./docs/development.md)

## Quick start

패키지는 비공개 GitHub 레포의 버전 태그에서 받습니다. 그 레포를 읽을 수 있는 GitHub 계정이 필요합니다.

```bash
pnpm add kriedombu-ui@github:Kriedombu/kriedombu-ui#v0.7.0
```

피어 의존성, PostCSS, 앱 CSS, 루트 레이아웃까지 붙이는 전체 순서는 [시작하기](./docs/getting-started.md)에 있습니다.
설정을 마치면 컴포넌트를 부릅니다.

```tsx
import { Button, Field, FormFrame } from "kriedombu-ui"

<FormFrame aria-label="거래처" onSubmit={save} actions={<Button type="submit">저장</Button>}>
  <Field label="상호" name="company" isRequired />
</FormFrame>
```

화면 하나를 통째로 세울 때는 [템플릿 선택](./docs/templates.md)에서 틀을 고르고, 그 틀의 황금 페이지(정답 예)에서 시작합니다.
