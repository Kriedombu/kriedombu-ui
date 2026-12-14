# Developing this repo

레포(https://github.com/Kriedombu/kriedombu-ui — 비공개, 읽기 권한이 필요합니다)에만 있는 내용입니다. 패키지 파일(tarball)에는 데모 앱과 문서가 들지 않습니다.

레포에는 데모 앱(컴포넌트 목록 `/`, 가이드 `/guide`)과 게이트가 함께 있습니다.

```bash
pnpm install
pnpm dev          # http://localhost:3000 — 컴포넌트 목록, /guide
pnpm gate         # 정적 검사, 검토 빌드, 패키지 앱, 브라우저 테스트, 토큰
```

게이트는 Playwright 브라우저가 필요합니다.

```bash
pnpm exec playwright install chromium firefox webkit
```

## More references

| 무엇                                   | 위치                                                                          |
| -------------------------------------- | ----------------------------------------------------------------------------- |
| 컴포넌트 명세                          | [docs/명세/](https://github.com/Kriedombu/kriedombu-ui/tree/master/docs/명세) |
| 컴포넌트 사용법, 토큰, 테마, 단계 설명 | 데모 앱의 `/guide`, `/parts/<컴포넌트>`                                       |
