import type { Metadata } from "next"
import Link from "next/link"

import { buttonVariants } from "@heroui/react"
import { PresetShell } from "@/components/presets/preset-shell"
import { Container } from "@/components/site/container"
import { siteConfig } from "@/lib/site"
import { cn } from "@/lib/utils"

// Next 기본 404는 영어 문구다. 한국어 화면으로 바꾼다.
// 루트 not-found는 루트 레이아웃(셸 없음) 안에 그려진다 — 셸은 lib/site.ts의 preset으로 여기서 그린다 (backlog 30 · B39)
export const metadata: Metadata = { title: "페이지를 찾을 수 없습니다" }

export default function NotFound() {
  return (
    <PresetShell id={siteConfig.preset}>
      <Container className="flex flex-col items-start gap-6 py-24">
        <p className="text-sm font-semibold text-muted">404</p>
        <h1 className="text-3xl font-bold">페이지를 찾을 수 없습니다</h1>
        <p className="text-muted">
          주소가 잘못되었거나 변경 · 삭제된 페이지입니다.
        </p>
        <Link href="/" className={cn(buttonVariants({ size: "lg" }))}>
          홈으로
        </Link>
      </Container>
    </PresetShell>
  )
}
