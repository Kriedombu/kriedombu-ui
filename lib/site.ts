// 데모 앱의 사이트 값은 이 파일 한 곳에만 둔다.
// 샘플 화면의 셸(80 · 81 · 82)이 쓰는 글은 lib/screens/copy.ts — 보일러플레이트 셸(프리셋 · 메뉴 · 푸터 값)은 제거했다(docs/보일러플레이트-짝.md)

export type SiteConfig = {
  name: string
  description: string
}

export const siteConfig: SiteConfig = {
  name: "kriedombu-ui 데모",
  description: "웹과 어드민이 같이 쓰는 디자인 시스템의 컴포넌트 데모",
}
