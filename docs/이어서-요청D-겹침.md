# 이어서 할 것 — 쓰는 앱 요청 K-24 · K-25 (멈춤)

쓰는 앱 요청으로 멈췄다(요청이 더 모인 뒤 한 번에 다시 시작). 이 브랜치의 wip 커밋에 코드 · 데모 · 시험이 들어 있다.
커밋 안의 구현은 고치기 전 빨강을 확인한 뒤 다시 넣은 것이고, **고친 뒤 검토 빌드 · 초록은 아직 확인하지 않았다.**

## 시험 상태(세 번호 같음)

- 고치기 전 빨강: 확인함 — chromium · `ONLY=photo,product-card,form-dialog,confirm-dialog` · 새 시험 넷 모두 실패
  - photo 「16:10 화면 · 녹화 비율…」 — `r-16-10 높이: 320 ≠ 200`
  - product-card 「결정 161 G10 그림 비율…」 — `1280 16:10 photo 이미지 영역 높이 = 너비 ÷ 비율: 151.14 ≠ 94.46`
  - form-dialog 「넓은 다이얼로그(size wide…)」 — `1280 너비: 448 ≠ 800`
  - confirm-dialog 「확인 잠금 이유…」 — `이유 보임`
- 고친 뒤 초록: 못 함 · 세 엔진: 못 함 · REPEAT=10: 못 함 · 판정 표(check:judgement copy · pack): 못 함 · gate:fast: 못 함
- 다시 시작할 때: `pnpm build:review` → 위 네 시험 초록 → 세 엔진 → REPEAT=10 → judgement → gate:fast

## K-24 FormDialog size — 했다(코드 · 데모 · 시험) / 남음

- API: `FormDialog`의 `size?: "default" | "wide"`(기본 `default` — 지금 꼴 그대로). `kind` form · info 둘 다 받음. 대화상자에 `data-size`
- 토큰: 고정 토큰 `--kui-dialog-wide: 800px`(`components/tokens/source.mjs` FIXED `dialog-wide` · `pnpm tokens:build` · 계약 토큰 목록 · Atlassian Modal large 800 · Carbon Modal lg)
- CSS: `overlay.css` `.kui-dialog[data-size="wide"] { max-width: var(--kui-dialog-wide) }` — 좁은 화면은 너비 100% · 둘레 16 그대로
- 데모: form-dialog 새 섹션 `wide`(안내 · 그림 `SCREEN` 800×500 SVG · Photo 16:10 contain) — `app/(kui)/parts/_demos/_photos.ts`의 `SCREEN`
- 시험: `tests/parts/form-dialog.mjs` 「넓은 다이얼로그…」(1280 · 768에서 800 · 360에서 328 · 그림 너비 · 기본 448 · 토큰) · axe 「열린 채 axe — 넓은 안내」
- 남은 일: 사용법 `app/(kui)/parts/_usage/overlay.ts` form-dialog에 size(「그림 · 움직이는 예시를 보이는 안내」) · 명세 50 표 118줄 · 130줄(줄을 끼우지 말고 그 줄 안에) · `pnpm manifest` · `node scripts/check-checklist.mjs --write` · `.changeset/` minor 한 줄 · 위 시험 순서

## K-24 Photo 16:10 — 했다(코드 · 데모 · 시험) / 남음

- API: `PhotoRatio`에 `"16:10"`(Photo · AspectRatio · CardGrid photoRatio · ProductCard ratio · Gallery가 같은 타입)
- CSS: `photo.css` `.kui-aspect[data-ratio="16:10"]` · `card.css` 세로 상품 카드 이미지 영역 16:10
- 비율 글을 일곱으로 맞춤: 사용법 photo · layout · guide data · 명세 40(줄 안에서) · composition.md · 컴포넌트-목록 · 형 시험 주석 · `scripts/product-ratio.test.mjs` RATIOS
- 데모: photo 새 섹션 `ratio-screen`(16:10 contain · 견줌 16:9 contain · 줄무늬 16:10) · product-card 새 섹션 `ratio-screen`(CardGrid 16:10 — 비율 그리드를 `RatioGrid` 함수로 뽑음 · 옛 섹션 그림은 그대로)
- 시험: `tests/parts/photo.mjs` 「16:10 화면 · 녹화 비율…」 · `tests/parts/product-card.mjs` G10 표에 16:10
- 남은 일: `pnpm manifest` · changeset · 시험 순서. AspectRatio 데모(`ratio-more`)에는 넣지 않음(기존 그림이 바뀜)

## K-25 ConfirmDialog disabledReason — 했다(코드 · 데모 · 시험) / 남음

- API: `ConfirmDialog`의 `disabledReason?: string` — `isConfirmDisabled`와 함께일 때만. `WithReason`(slot `confirm-action-reason`)으로 확인 버튼 아래 보이는 글 · 버튼 `aria-disabled` · `aria-describedby` · `data-blocked` · 포커스 받음 · `run()`이 isConfirmDisabled로 막음. 이유가 없으면 지금처럼 비활성. 닫는 길(버튼뿐)은 바꾸지 않음
- 데모: confirm-dialog 새 섹션 `locked`(「다시 맞추는 중이라 지금은 끝낼 수 없습니다.」 · 횟수 `locked-n` · `locked-closes`)
- 시험: `tests/parts/confirm-dialog.mjs` 「확인 잠금 이유…」 · 「확인 잠금 이유 — 좁은 너비 360…」 · axe 「열린 채 axe — 확인 잠금 이유」
- 남은 일: `components/lint/kui-names.json`에 `confirm-action-reason`(또는 `pnpm lint-data`) · 사용법 overlay.ts confirm-dialog에 disabledReason · 명세 50 표 91줄(그 줄 안에) · `pnpm manifest` · check-checklist --write · changeset · 시험 순서

## 바뀌는 기존 그림

없음으로 설계함(새 섹션만) — 확인 못 함. 새 섹션: photo `ratio-screen` · product-card `ratio-screen` · form-dialog `wide` · confirm-dialog `locked`
