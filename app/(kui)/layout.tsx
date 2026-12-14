import { ScrollTop } from "kriedombu-ui/next"

/** 데모 셸 — 경로가 바뀌면 맨 위에서 시작한다(107 ScrollTop · 05 60·70-34 앱이 고름).
 * 컴포넌트 테스트 · 그림 기준이 도는 캔버스(/parts/<slug>)와 판정 목차(/) — 공개 빌드에서는 /parts가 /components로 옮겨 가고
 * / 는 문서 사이트 홈(app/(kui)/page.tsx가 검토 모드에 따라 고름 · 셸은 app/_showcase)이다(쇼케이스 재설계 — 설계 1-3 · 1-4) */
export default function KuiLayout({ children }: { children: React.ReactNode }) {
  return (
    <main id="main" tabIndex={-1} className="demo-page">
      <ScrollTop />
      {children}
    </main>
  )
}
