---
"kriedombu-ui": patch
---

CardGrid의 이름(`aria-label` · `aria-labelledby`)을 목록(`ul`)에 단다 — 바깥 div는 역할이 없어 이름을 받을 수 없었다(axe aria-prohibited-attr). 쓰는 쪽 코드는 바꾸지 않아도 된다
