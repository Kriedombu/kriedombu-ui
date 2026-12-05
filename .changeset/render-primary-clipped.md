---
"kriedombu-ui": patch
---

렌더 검사(`kriedombu-ui/testing` `checkRender` · `bin render` · `hook stop`)가 스크롤 칸이 잘라 낸 주 단추를 세지 않습니다(D10 F5).

- 한 장씩 보이는 `Rail itemSize="full"` 배너처럼 칸을 모두 DOM에 두는 부품에서, 화면에 보이는 장의 주 단추만 셉니다. 엿보이는 장(일부라도 보임)은 셉니다.
- 문서를 아래로 내려야 보이는 단추는 그대로 셉니다.

앱의 알려진 위반 목록에 Rail 배너 때문에 넣은 줄은 걷을 수 있습니다.
