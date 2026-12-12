"use client"

// 파일 값(명세 70 파일r · 05 60·70-16) — 정보 목록의 값 위치에 파일 하나. 첫 줄 아이콘 + 이름 + 크기, 다음 줄 버튼(어드민 account-detail.tsx:184-240 · signup-detail.tsx:302-325)
//  - 이름이 없으면 「파일 없음」과 앱의 등록 버튼 · 볼 권한이 없으면 이름 아래 「볼 권한이 없습니다」만(버튼 없음) · 둘이면 「파일 없음」만
//  - 버튼 그룹은 인쇄에서 숨긴다(05 60·70-35). 새 탭 숨은 글 · 내려받기 시작 알림은 버튼(2 ButtonLink)과 앱이 맡는다
import { FileText } from "lucide-react"
import type { ReactNode } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"
import { Wrap } from "../text/Truncate.tsx"

export type FileValueProps = DomProps & {
  /** 파일 이름 — 없으면 「파일 없음」 형태 */
  name?: string
  /** 앱이 만든 크기 글(240KB) */
  size?: string
  /** 볼 권한이 없는 때 — 버튼을 그리지 않는다 */
  isLocked?: boolean
  /** 새 탭 · 내려받기 · 교체(ButtonLink · Button). 이름이 없으면 등록 버튼 */
  actions?: ReactNode
}

export function FileValue({
  name,
  size,
  isLocked = false,
  actions,
  ...rest
}: FileValueProps) {
  const copy = useCopy().file
  const hasName = Boolean(name?.trim())
  const showActions = !isLocked && Boolean(actions)
  return (
    <div
      {...domProps(rest, "file-value")}
      className="kui-file-value"
      data-empty={hasName ? undefined : ""}
      data-locked={isLocked ? "" : undefined}
    >
      {hasName ? (
        <span className="kui-file-value-line">
          <span className="kui-file-value-icon" aria-hidden="true">
            <FileText size={16} />
          </span>
          <span className="kui-file-value-name">
            <Wrap>{name}</Wrap>
            {size && (
              <>
                <SrGap />
                <span className="kui-file-value-size">{size}</span>
              </>
            )}
          </span>
        </span>
      ) : (
        <span className="kui-file-value-none">{copy.none}</span>
      )}
      {hasName && isLocked && <SrGap />}
      {hasName && isLocked && (
        <span className="kui-file-value-locked">{copy.locked}</span>
      )}
      <SrGap />
      {showActions && (
        <span className="kui-file-value-actions" data-print-hide="">
          {actions}
        </span>
      )}
    </div>
  )
}
