import type { Metadata } from "next"
import Link from "next/link"

import { Container } from "@/components/site/container"
import { kitSamples } from "@/lib/sample/kit"

export const metadata: Metadata = { title: "부품 견본" }

// 부품 견본 목록 — 템플릿 전용(잎으로 파생할 때 지운다). 부품마다 한 화면, 상태는 주소(?state=…)로 연다
export default function KitIndexPage() {
  return (
    <Container className="flex flex-col gap-8 py-10 md:py-14">
      <header className="flex max-w-3xl flex-col gap-3">
        <h1 className="font-heading text-2xl font-bold md:text-3xl">
          부품 견본
        </h1>
        <p className="text-muted">
          이 보일러플레이트가 주는 공용 부품을 한 화면씩 봅니다. 견본 데이터에는
          도메인이 없습니다. 템플릿 전용 — 잎으로 파생할 때 지웁니다.
        </p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kitSamples.map((s) => (
          <li
            key={s.slug}
            className="relative flex flex-col gap-2 rounded-(--card-radius) border border-separator p-5 hover:border-border"
          >
            <h2 className="font-heading text-lg font-bold">
              <Link
                href={`/kit/${s.slug}`}
                className="after:absolute after:inset-0"
              >
                {s.title}
              </Link>
            </h2>
            <p className="text-sm text-muted">{s.summary}</p>
            <p className="mt-auto pt-2 text-xs text-muted">{s.source}</p>
          </li>
        ))}
      </ul>
    </Container>
  )
}
