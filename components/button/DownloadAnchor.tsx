"use client"

import { useRef, type AnchorHTMLAttributes } from "react"

export function DownloadAnchor({
  download,
  onStart,
  children,
  ...props
}: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "download"> & {
  download?: true | string | (() => string)
  onStart?: () => void
}) {
  const last = useRef(0)
  return (
    <a
      {...props}
      download={typeof download === "string" ? download : ""}
      onClick={(e) => {
        // 0.5초 안의 두 번째 누름은 버린다(05 30-38)
        if (e.timeStamp - last.current < 500 && last.current) {
          e.preventDefault()
          return
        }
        last.current = e.timeStamp
        if (typeof download === "function")
          e.currentTarget.download = download()
        onStart?.()
      }}
    >
      {children}
    </a>
  )
}
