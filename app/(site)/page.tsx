import Link from "next/link"

import { buttonVariants } from "@heroui/react"
import { Container } from "@/components/site/container"
import { cn } from "@/lib/utils"

// 🔴 자리표시 첫 화면 — 파생 레포에서 전부 교체한다.
// 구조는 레퍼런스의 빈도로, 표현은 벤치마크로 정한다 (CLAUDE.md 「화면을 만들기 전에」).
export default function Page() {
  return (
    <>
      <section className="border-b border-separator">
        <Container className="grid gap-8 py-16 md:grid-cols-2 md:items-center md:py-24">
          <div className="space-y-6">
            <p className="text-sm font-semibold tracking-widest text-muted">
              자리표시
            </p>
            <h1 className="text-3xl leading-tight font-bold md:text-5xl">
              첫 화면의 핵심 문장이 들어갈 자리
            </h1>
            <p className="text-base text-muted md:text-lg">
              보조 설명 문장. 파생 레포에서 레퍼런스 리서치를 한 뒤 채운다.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/contact"
                className={cn(buttonVariants({ size: "lg" }))}
              >
                주요 행동
              </Link>
              <Link
                href="/about"
                className={cn(
                  buttonVariants({ size: "lg", variant: "outline" })
                )}
              >
                보조 행동
              </Link>
            </div>
          </div>
          <div
            aria-hidden
            className="aspect-4/3 rounded-xl bg-surface-secondary"
          />
        </Container>
      </section>

      <section>
        <Container className="py-16 md:py-24">
          <h2 className="text-2xl font-bold md:text-3xl">섹션 제목 자리</h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {["첫째", "둘째", "셋째"].map((label) => (
              <li
                key={label}
                className="rounded-xl border border-separator p-6"
              >
                <p className="text-lg font-semibold">{label} 항목</p>
                <p className="mt-2 text-sm text-muted">항목 설명 자리</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  )
}
