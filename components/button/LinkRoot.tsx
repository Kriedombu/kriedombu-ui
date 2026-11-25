"use client"

// 링크 단추의 뿌리 — 처리 중인 단추 줄 안에서는 초점만 되고 나가지 않는다
import type { MouseEvent } from "react"

import { AppLink, type LinkProps } from "../behavior/aria-router.tsx"
import { DownloadAnchor } from "./DownloadAnchor.tsx"
import { useGroupLocked } from "./group.tsx"

export function LinkRoot({
  download,
  onStart,
  scroll,
  ...props
}: Omit<LinkProps, "download"> & {
  download?: true | string | (() => string)
  onStart?: () => void
}) {
  const isLocked = useGroupLocked()
  const lock = isLocked && {
    "aria-disabled": true,
    "data-disabled": "true",
    onClick: (e: MouseEvent) => e.preventDefault(),
  }
  if (typeof download === "function" || onStart)
    return (
      <DownloadAnchor
        {...props}
        {...lock}
        isLocked={isLocked}
        download={download}
        onStart={onStart}
      />
    )
  return (
    <AppLink
      {...props}
      {...lock}
      scroll={scroll}
      download={download === true ? "" : download}
    />
  )
}
