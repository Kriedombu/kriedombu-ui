import { ScrollTop } from "kriedombu-ui/next"

/** 데모 셸 — 경로가 바뀌면 맨 위에서 시작한다(107 ScrollTop · 05 60·70-34 앱이 고름) */
export default function KuiLayout({ children }: { children: React.ReactNode }) {
  return (
    <main id="main" tabIndex={-1} className="demo-page">
      <ScrollTop />
      {children}
    </main>
  )
}
