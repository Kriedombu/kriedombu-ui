export default function KuiLayout({ children }: { children: React.ReactNode }) {
  return (
    <main id="main" tabIndex={-1} className="demo-page">
      {children}
    </main>
  )
}
