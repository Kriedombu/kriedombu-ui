"use client"

// 82 푸터 — 뼈대(명세 60의 82). 영역과 랜드마크만 — 문구 · 사업자 정보(dl 한 줄 형식) · 링크 · 저작권은 앱이 넣는다
// 위 1px 선, 위 여백 --sec, 아래 여백 --sec × 2(맨 위로 버튼이 마지막 줄을 가리지 않게 — 대런 80). 링크가 없으면 nav를 그리지 않는다
// <footer>는 main · article · aside · nav · section 밖에 두면 contentinfo가 된다(앱의 셸 영역)
// 원본: 웹 components/presets/d-b3/shell.tsx:212-255(아래 여백의 이유 :215) · 데모 데모.jsx:179
import type { ReactNode } from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"

export type FooterLink = { href: string; label: string }

export type FooterProps = DomProps & {
  /** 왼쪽 패널(상호 · 사업자 정보) */
  children: ReactNode
  /** 아래 메뉴 */
  links?: readonly FooterLink[]
  /** 링크 메뉴의 이름 — 기본 footer.label(「하단 메뉴」) */
  label?: string
}

export function Footer({ children, links, label, ...rest }: FooterProps) {
  const copy = useCopy()
  return (
    <footer {...domProps(rest, "site-footer")} className="kui-site-footer">
      <div className="kui-site-footer-body">{children}</div>
      {links && links.length > 0 && (
        <nav
          aria-label={label ?? copy.footer.label}
          className="kui-site-footer-nav"
        >
          <ul className="kui-site-footer-links">
            {links.map((l) => (
              <li key={l.href + l.label}>
                <AppLink href={l.href} className="kui-site-footer-link">
                  {l.label}
                </AppLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </footer>
  )
}
