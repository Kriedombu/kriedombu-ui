import { ExternalLink } from "lucide-react"
import type { ReactNode } from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { CopyText } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { buttonAttrs } from "./attrs.ts"
import type { ButtonProps } from "./Button.tsx"
import { DownloadAnchor } from "./DownloadAnchor.tsx"
import { StableLabel } from "./StableLabel.tsx"

export type ButtonLinkProps = DomProps &
  Pick<
    ButtonProps,
    "size" | "tone" | "fullWidth" | "startIcon" | "endIcon" | "children"
  > & {
    href: string
    variant?: Exclude<ButtonProps["variant"], "text">
    /** false면 이동 뒤 자리 그대로 */
    scroll?: boolean
    target?: "_blank"
    /** 새 탭일 때 화면 읽기에만 */
    srText?: ReactNode
    /** 함수면 누를 때 파일 이름을 만든다 */
    download?: true | string | (() => string)
    /** 내려받기를 누를 때 한 번 — 시작 알림은 앱 */
    onStart?: () => void
    /** 옆의 안내 글 id */
    describedBy?: string
  }

/** 단추 모양의 링크 — 서버 컴포넌트에서도 그린다 */
export function ButtonLink({
  href,
  variant = "primary",
  tone,
  size = "md",
  fullWidth = false,
  scroll,
  target,
  srText,
  download,
  onStart,
  describedBy,
  startIcon,
  endIcon,
  children,
  ...rest
}: ButtonLinkProps) {
  const inner = (
    <>
      {startIcon && (
        <span className="kui-button-icon" aria-hidden="true">
          {startIcon}
        </span>
      )}
      <StableLabel>{children}</StableLabel>
      {target && (
        <>
          <span className="kui-button-icon" aria-hidden="true">
            <ExternalLink size={16} />
          </span>
          <span className="kui-sr-only">
            {" "}
            {srText ?? <CopyText pick="link.newTab" />}
          </span>
        </>
      )}
      {endIcon && (
        <span className="kui-button-icon" aria-hidden="true">
          {endIcon}
        </span>
      )}
    </>
  )
  const common = {
    ...domProps(rest),
    "data-slot": "button-link",
    ...buttonAttrs({ variant, tone, size, fullWidth }),
    className: "button kui-button",
    "aria-describedby": describedBy,
  }
  if (typeof download === "function" || onStart)
    return (
      <DownloadAnchor
        {...common}
        href={href}
        download={download}
        onStart={onStart}
      >
        {inner}
      </DownloadAnchor>
    )
  return (
    <AppLink
      {...common}
      href={href}
      scroll={scroll}
      download={download === true ? "" : download}
      target={target}
      rel={target && "noopener"}
    >
      {inner}
    </AppLink>
  )
}
