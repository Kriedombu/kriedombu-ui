---
"kriedombu-ui": minor
---

구역 모드가 앱 테마를 따름(빈틈 G12 · 결정 161). `themeToCss(테마, { root, extra })` — `root`(`<html>`에 맞는 겹 하나 · `:root` · `html`로 시작)를 주면 라이트 · 다크 값을 뿌리와 그 아래 구역 두 꼴로 `kriedombu.theme` 층에 내어, 프리셋 테마를 쪽마다 고르는 앱에서도 `Scope mode="dark"` · `"light"`와 거기서 연 창 · 목록 · 토스트가 그 프리셋의 값을 받음. `extra`는 역할 밖 앱 값을 모드마다 같은 블록에. 명령은 `kriedombu-ui theme --root 선택자 --extra 이름=값`. 이름 없는 기본 출력은 그대로. 이름 테마는 조상 다크 꼴에 `:not([data-theme="light"])`를 걸어 다크 쪽 안 `Scope mode="light"`가 라이트로 나옴(고침). 새 색 역할 다섯 — 반전 판 `--inverse` · `--inverse-foreground` · `--inverse-muted` · `--inverse-link` · `--inverse-focus`(라이트에서 짙고 다크에서 옅음 · 글 · 보조 글 · 링크 4.5 · 초점 3 — 굳힌 테마 · 뽑은 테마 모두). `kriedombu-ui check`가 `<html>`에만 묶인 테마 블록(색 역할을 `:root[data-theme="dark"]` · `html.dark`에만 적은 규칙)을 빨강 — 탈출 `kui-allow theme-root: 이유`.
