"use client"

// 121 코드 블록(명세 60의 121 · D4 사용자 말 2026-12-01 「클릭 시 복사되는 버튼이 우측 상단에」 · 「어떤 언어인지도 주석같은 작은 크기로 좌측 상단에」)
// 머리 줄: 왼쪽 위 언어 이름(작은 글 · 흐린 색) · 오른쪽 위 복사 단추(10 CopyButton sm — 누르면 「복사했습니다」 · 읽기 · 키보드 그대로)
// 본문: <pre><code> — 줄바꿈 그대로 · 넘치는 낱말은 칸 안에서 끊음(가로 넘김 없음 — 넘김 구역의 Tab 자리를 만들지 않는다)
// 글자 색 칠하기(문법 강조)는 하지 않는다 — 근거 · 판정 없음(명세 60의 121 열린 것)
import { CopyButton } from "../button/CopyButton.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"

export type CodeBlockProps = DomProps & {
  /** 코드 — 보이는 글 그대로 복사된다 */
  children: string
  /** 왼쪽 위 언어 이름(tsx · ts · css · bash · yaml …) */
  lang: string
  /** 복사 단추가 읽는 이름 — 기본 「<언어> 코드 복사」(보이는 글 「복사」를 담는다 · WCAG 2.5.3) */
  copyLabel?: string
}

export function CodeBlock({
  children,
  lang,
  copyLabel,
  ...rest
}: CodeBlockProps) {
  const copy = useCopy()
  return (
    <div
      {...domProps(rest)}
      data-slot="code-block"
      data-lang={lang}
      className="kui-code-block"
    >
      <div className="kui-code-block-head">
        <span data-slot="code-block-lang" className="kui-code-block-lang">
          {lang}
        </span>
        <CopyButton
          value={children}
          size="sm"
          accessibleLabel={copyLabel ?? copy.codeBlock.copyName(lang)}
        />
      </div>
      <pre className="kui-code-block-pre">
        <code data-slot="code-block-code">{children}</code>
      </pre>
    </div>
  )
}
