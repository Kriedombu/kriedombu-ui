"use client"

import { useRouter } from "@react-aria/utils"
import { ChevronLeft } from "lucide-react"
import { Button as AriaButton } from "react-aria-components"

import { AppLink } from "../behavior/aria-router.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { Button } from "./Button.tsx"
import { ButtonLink } from "./ButtonLink.tsx"

export type BackButtonProps = DomProps & {
  /** 있으면 링크 — 목록 조건을 붙인 주소는 앱(listBack) */
  href?: string
  /** href가 없고 히스토리도 없을 때 */
  fallbackHref?: string
  /** 어디로 가는지 */
  label?: string
  /** outline은 오류 화면의 단추 줄(68) */
  variant?: "ghost" | "outline" | "link"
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
  ...rest
}: BackButtonProps) {
  const copy = useCopy()
  const router = useRouter()
  const text = label ?? copy.back.label
  const common = { ...domProps(rest), "data-slot": "back-button" }
  const icon = <ChevronLeft size={16} data-icon="chevron-x" />
  const go = () => {
    if (history.length > 1) return history.back()
    if (router.isNative) return location.assign(fallbackHref)
    const a = document.createElement("a")
    a.href = fallbackHref
    router.open(a, NO_KEYS, fallbackHref, undefined)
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
