// 118 긴 글 본문(명세 60의 118 · 05 60-7 · 60-14) — 약관 · 안내 · 메일 초안. 글은 밀도의 본문 크기(5A), 최대 너비 640
// 링크는 굵지 않은 글 링크(긴 글은 굵게 하지 않음 · 밑줄 띄움 2), 좁은 너비의 글 표는 넘침 템플릿(96)
// 원본: 웹 app/(site)/notices/[id]/page.tsx:45 · 어드민 inquiries/_components/inquiry-detail.tsx:100 · 141 · 데모 데모.jsx:55 · 188 · 컴포넌트.css:147
import type { ReactNode } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { ScrollShadow } from "../layout/ScrollShadow.tsx"

export type ProseProps = DomProps & { children: ReactNode }

function ProseRoot({ children, ...rest }: ProseProps) {
  return (
    <div {...domProps(rest, "prose")} className="kui-prose">
      {children}
    </div>
  )
}

/** 줄바꿈을 그대로(메일 초안 · 공지 본문) */
function Pre({ children, ...rest }: DomProps & { children: string }) {
  return (
    <p {...domProps(rest, "prose-pre")} className="kui-prose-pre">
      {children}
    </p>
  )
}

/** 글 표 — 좁으면 가로로 스크롤한다(넘칠 때만 Tab이 서는 영역). 헤더 셀의 scope는 앱이 단다 */
function Table({
  label,
  children,
  ...rest
}: DomProps & { label: string; children: ReactNode }) {
  return (
    <ScrollShadow {...rest} label={label}>
      <table className="kui-prose-table">{children}</table>
    </ScrollShadow>
  )
}

export const Prose = Object.assign(ProseRoot, { Pre, Table })
