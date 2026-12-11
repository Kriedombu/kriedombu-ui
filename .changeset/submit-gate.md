---
"kriedombu-ui": minor
---

붙기 전 제출을 틀이 막습니다. `action` 없는 `FormFrame`은 자바스크립트가 붙기 전에는 아무것도 보내지 않고(안의 제출 `Button`은 `aria-disabled` · 모양 그대로), 붙은 뒤에는 브라우저 제출을 늘 막고 `onSubmit`만 부릅니다. `action`이 있으면 막지 않고 브라우저가 보내며, 주소 `action`의 기본 method는 `post`입니다. 제출 `Button`은 `useFormStatus`로 보내는 동안 스스로 기다림 꼴이 됩니다. 조립 린트에 `no-implicit-get`(method 없는 날 `form` · 비밀번호 칸이 든 GET 폼)을 더했습니다. 묶음 `sideEffects`를 CSS만으로 적어 쓰지 않는 컴포넌트가 앱 묶음에서 빠집니다.
