---
"kriedombu-ui": patch
---

조립 린트 `no-hand-surface`가 테마 그림자와 ring 테두리로 만든 손 카드를 잡습니다(D10 F1).

- `shadow-surface` · `shadow-field` · `shadow-overlay`(HeroUI 테마 그림자)와 앱이 `@theme`에 더한 그림자 이름을 그림자로 셉니다. 색 역할과 이름이 겹쳐도(`surface`) 그림자입니다(Tailwind 4가 테마 그림자를 먼저 고름). 그림자 색(`shadow-separator` · `shadow-red-500/20` · `shadow-[#000]`)과 `shadow-none`은 세지 않습니다.
- `ring` · `ring-1` · `inset-ring`을 테두리 폭으로 셉니다. 폭 0(`ring-0` · `border-0`)은 세지 않습니다.
- 조립 측정기 · `bin check`도 같은 판정을 씁니다. `kui-names.json`에 `shadows`를 더했습니다.

앱에서 새로 잡히는 손 카드는 `Panel` 등 표면 부품으로 바꿉니다.
