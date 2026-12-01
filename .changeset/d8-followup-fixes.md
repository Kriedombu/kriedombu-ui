---
"kriedombu-ui": patch
---

D8 역반영 뒤에 찾은 결함을 고칩니다.

- 부르는 쪽이 넘긴 `data-slot`이 부품의 제 이름보다 앞섭니다 — 66 CommandResult의 다시 시도 단추가 `command-retry`, 56 ConfirmDialog의 이름 칸이 `confirm-type`으로 남습니다(전에는 `retry-button` · `field`로 덮였습니다). 모든 부품이 같은 꼴입니다.
- 29 RadioGroup · 28 Checkbox · 34 Switch의 보기 줄 전체가 누르는 곳입니다(전에는 글 폭만). 겉모양은 그대로입니다.
- 80 StickyHeader가 얇아지거나 되돌아와도 scrollY가 그대로입니다(전에는 브라우저 스크롤 고정이 16쯤 당겼습니다). 겉모양은 그대로입니다.
- `LeaveGuard`의 `navigate`를 고르는 것으로 — NextRouter 안이면 주지 않고 뿌리 레이아웃에 `<LeaveGuard />` 하나를 둡니다. README 5절 · `/guide`에 뿌리에 한 번 두는 부품(Toaster · LeaveGuard · NavProgress)을 적었고, 창 없이 `useLeaveGuard`를 쓰면 개발 때 콘솔에 알립니다.
- 103 `BackForwardRefresh`가 돌아온 뒤 할 일을 하는 동안(0.6초 창 · 부른 새로 받기가 그려질 때까지) `<html data-kui-back-refresh>`를 켜고 끝나면 지웁니다(화면에는 보이지 않습니다). 주 스레드가 밀린 때 해시 링크를 누르면 서버에서 다시 받고 해시가 지워지던 결함도 고쳤습니다(D8 후속 시험이 찾음).
- README의 설명 글을 업계 용어로 바꿨습니다(시드 색 · 프리셋 테마 · 루트 레이아웃 · 캐스케이드 레이어 · 피어 의존성 · 버전 올리기 등 — 결정 112). 코드 예 · 이름 · 동작은 그대로입니다.
