"use client"

import { ArrowLeft, ChevronLeft } from "lucide-react"
import { Button as AriaButton } from "react-aria-components"
// 피어 react-aria에서 import한다 — RouterProvider(react-aria-components → react-aria)와 같은 컨텍스트. @react-aria/utils는 react-aria를 따로 의존해
//   범위 안 새 버전이 하나 더 설치되면 컨텍스트가 갈린다(D5 찾은 것 26). 안쪽 경로는 dialog-parts의 LiveAnnouncer와 같은 패턴 — 피어 버전이 고정(3.52.1)
import { useRouter } from "react-aria/private/utils/openLink"

import { AppLink } from "../behavior/aria-router.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { Tooltip } from "../overlay/Tooltip.tsx"
import { buttonAttrs } from "./attrs.ts"
import { Button } from "./Button.tsx"
import { ButtonLink } from "./ButtonLink.tsx"
import { IconButton } from "./IconButton.tsx"
import { LinkRoot } from "./LinkRoot.tsx"

export type BackButtonProps = DomProps & {
  /** 있으면 링크 — 목록 쿼리를 붙인 주소는 앱(listBack) */
  href?: string
  /** href가 없고 히스토리도 없을 때 */
  fallbackHref?: string
  /** 어디로 가는지 */
  label?: string
  /** outline은 오류 화면의 버튼 그룹(68) */
  variant?: "ghost" | "outline" | "link"
  /** 글을 숨기고 왼쪽 화살표(arrow-left)만 — 이름(label)은 화면 읽기 이름 + 툴팁(규칙 3). 앱 바 맨 앞(DocumentPage · 규칙 4.7 「뒤로 자리」 ·
   *  Material top app bar의 이끄는 아이콘). ghost · outline만(link variant는 ghost로 그림) */
  iconOnly?: boolean
}

const NO_KEYS = {
  metaKey: false,
  ctrlKey: false,
  altKey: false,
  shiftKey: false,
}

export function BackButton({
  href,
  fallbackHref = "/",
  label,
  variant = "ghost",
  iconOnly = false,
  ...rest
}: BackButtonProps) {
  const copy = useCopy()
  const router = useRouter()
  const text = label ?? copy.back.label
  const common = { ...domProps(rest, "back-button") }
  // 글 붙은 뒤로는 꺾쇠 16(글 앞 기호) · 아이콘만은 화살표 20(앱 바 이끄는 아이콘 — 헤더 메뉴 버튼과 같은 20 · 결정 156)
  const icon = iconOnly ? (
    <ArrowLeft size={20} />
  ) : (
    <ChevronLeft size={16} data-icon="chevron-x" />
  )
  const go = () => {
    if (history.length > 1) return history.back()
    if (router.isNative) return location.assign(fallbackHref)
    const a = document.createElement("a")
    a.href = fallbackHref
    router.open(a, NO_KEYS, fallbackHref, undefined)
  }
  if (iconOnly) {
    const v = variant === "link" ? "ghost" : variant
    if (!href)
      return (
        <IconButton
          {...common}
          variant={v}
          label={text}
          icon={icon}
          onPress={go}
        />
      )
    return (
      <Tooltip content={text} describes={false}>
        <LinkRoot
          {...common}
          {...buttonAttrs({ variant: v, isIconOnly: true })}
          className="button kui-button"
          aria-label={text}
          href={href}
        >
          <span className="kui-button-icon" aria-hidden="true">
            {icon}
          </span>
        </LinkRoot>
      </Tooltip>
    )
  }
  if (variant === "link") {
    const inner = (
      <>
        <ChevronLeft size={16} aria-hidden="true" />
        <span className="kui-label">{text}</span>
      </>
    )
    return href ? (
      <AppLink {...common} className="kui-back-link" href={href}>
        {inner}
      </AppLink>
    ) : (
      <AriaButton {...common} className="kui-back-link" onPress={go}>
        {inner}
      </AriaButton>
    )
  }
  return href ? (
    <ButtonLink {...common} variant={variant} href={href} startIcon={icon}>
      {text}
    </ButtonLink>
  ) : (
    <Button {...common} variant={variant} startIcon={icon} onPress={go}>
      {text}
    </Button>
  )
}
