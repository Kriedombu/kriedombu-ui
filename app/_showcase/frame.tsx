import type { ReactNode } from "react"
import { GitBranch } from "lucide-react"

import { SiteFrame } from "kriedombu-ui"
import { NextNavLocation } from "kriedombu-ui/next"

import pkg from "../../package.json"
import { PARTS_PATH } from "../(showcase)/parts/path"

/** 공개 미리보기 쇼케이스의 셸(결정 202 · 203 · 207) — 헤더(로고 · 메뉴 · GitHub) · 푸터. 보기 설정(테마 · 모드 · 밀도 · radius)은 본문 보기 막대에만 둔다.
 * (showcase) 레이아웃과, 공개 빌드의 (kui) 레이아웃(컴포넌트 상세 /parts/<slug>)이 함께 쓴다 */
const REPO = "https://github.com/Kriedombu/kriedombu-ui-readme-preview"
const NAV = [
  { href: "/", label: "개요" },
  { href: PARTS_PATH, label: "컴포넌트" },
  { href: "/#examples", label: "템플릿 · 예제" },
  { href: "/guide", label: "가이드" },
]
const TOOLS = [{ href: REPO, label: "GitHub", icon: <GitBranch /> }]
const FOOTER = {
  lines: [
    `kriedombu-ui v${pkg.version} · 접근성 WCAG 2.2 AA 테스트 · chromium · firefox · webkit 테스트`,
  ],
  links: [
    { href: REPO, label: "GitHub" },
    { href: `${REPO}/blob/main/CHANGELOG.md`, label: "변경 기록" },
  ],
}

export function ShowcaseFrame({ children }: { children: ReactNode }) {
  return (
    <NextNavLocation>
      <SiteFrame
        brand={{ name: "kriedombu-ui", href: "/" }}
        nav={NAV}
        navTitle="kriedombu-ui"
        tools={TOOLS}
        themeToggle={false}
        footer={FOOTER}
      >
        {children}
      </SiteFrame>
    </NextNavLocation>
  )
}
