---
"kriedombu-ui": minor
---

`@types/react`(`^19`)를 선택 피어 의존성으로 적었습니다. pnpm 모노레포에서 패키지의 형 파일이 숨은 공용 위치의 다른 `@types/react`를 읽어 설치 순서마다 형 오류가 나던 것을 막습니다. TypeScript 앱은 `pnpm add -D @types/react@^19`(이미 19 줄이면 그대로)로 설치합니다.
