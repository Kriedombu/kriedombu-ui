# fullstack-boilerplate-user-web

사용자 웹(B2C) 보일러플레이트 — Next.js 16.3.8 App Router · HeroUI v3 · Tailwind v4 · Pretendard.
화면 모양은 프리셋(`lib/presets/registry.json` — d-l1 · d-l3 · w-l3)으로 고르고, 데이터는 계약(`contract/openapi.yaml`)에서 생성한 타입 + 목 API로 돈다.
규칙 · 스택 · 파생 절차는 [CLAUDE.md](CLAUDE.md), 레이아웃 근거는 [docs/레이아웃-근거.md](docs/레이아웃-근거.md).

```bash
pnpm install
pnpm dev     # http://localhost:3000 — /presets(프리셋 견본) · /kit(부품 견본) · /sample(데이터 견본)
pnpm gate    # 타입 · 린트 · 서식 · 잔재 · 운영 의존성 · 파생 · 계약 · 목 데이터 · 게이트 서버 · 레이아웃 · 접근성 · 기능 · 캡처 · 토큰 · 검토 모드 꺼짐 · 응답 머리글
```

게이트는 Playwright 브라우저가 필요하다: `pnpm exec playwright install chromium`
