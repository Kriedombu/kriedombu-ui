import Link from "next/link"

import type { ShellProps } from "@/components/presets/types"
import { Container } from "@/components/site/container"

// 바닥글 한 줄(기본 프리셋 base) — 회사명 왼쪽 · 바닥글 링크(약관 등) 오른쪽. 좁으면 두 줄로 쌓인다
// 잎 8곳이 같은 모양(backlog 9 · B22). 바꾼 이유는 어느 잎에도 없다 — 프리셋이 덮는다
// (사업자 정보처럼 여러 줄이 필요한 잎은 프리셋의 바닥글에서 늘린다)
export function SiteFooter({ site }: ShellProps) {
  return (
    <footer className="mt-16 border-t border-separator bg-surface-secondary">
      <Container className="flex flex-col gap-2 py-6 text-sm text-muted md:flex-row md:items-center md:justify-between">
        <p>
          © {new Date().getFullYear()} {site.footer.company}
        </p>
        <nav aria-label="하단 메뉴">
          <ul className="flex flex-wrap gap-x-5">
            {site.footer.links.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex min-h-10 items-center hover:text-foreground"
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </footer>
  )
}
