// 템플릿 화면(첫 화면 · /kit · /sample)의 셸 — lib/site.ts의 preset으로 고른 프리셋이 그린다 (backlog 30 · B39)
// 파생 레포는 preset 한 줄로 테마 · 머리글 · 바닥글을 바꾼다. 404는 app/not-found.tsx가 같은 프리셋으로 그린다
import { PresetShell } from "@/components/presets/preset-shell"
import { siteConfig } from "@/lib/site"

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <PresetShell id={siteConfig.preset}>{children}</PresetShell>
}
