"use client"

// 120 앞뒤 항목 이동(명세 60의 120 · 05 60·70-11) — 이전 · 몇 번째 · 다음(7A). 버튼은 테두리 Button, 화살표는 그림 속 빈자리만큼 당긴다(B)
// prevHref · nextHref 가운데 하나라도 주면 링크 스타일 — 없는(null) 쪽은 자리만 남기고 숨긴다. 아니면 onChange 버튼 스타일 — 끝에서 그 버튼이 꺼지고
// 포커스가 사라지지 않게 가운데 글(tabIndex -1)로 옮긴다. 전체 0이면 그리지 않고, 값은 1-전체로 자른다
// 원본: 대런에 같은 것 없음 · 데모 데모.jsx:57 · 180 · 컴포넌트.css:149 · 162 · 비교10.jsx · 비교10.css B
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { Button } from "../button/Button.tsx"
import { ButtonLink } from "../button/ButtonLink.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"

export type PrevNextProps = DomProps & {
  /** 전체 수 */
  total: number
  /** 몇 번째(1부터) */
  value?: number
  defaultValue?: number
  /** 이전 · 다음 버튼을 누를 때 새 번호(1 – total) — 끝을 넘지 않는다. prevHref · nextHref를 주면 링크라 부르지 않음 */
  onChange?: (value: number) => void
  /** 주면 링크 — null이면 그 끝 */
  prevHref?: string | null
  nextHref?: string | null
}

const whole = (n: number) => (Number.isFinite(n) ? Math.floor(n) : 1)

export function PrevNext({
  total: rawTotal,
  value,
  defaultValue = 1,
  onChange,
  prevHref,
  nextHref,
  ...rest
}: PrevNextProps) {
  const copy = useCopy().prevNext
  const [own, setOwn] = useState(defaultValue)
  const root = useRef<HTMLElement>(null)
  const center = useRef<HTMLSpanElement>(null)
  const total = Math.max(0, whole(rawTotal))
  const clamp = (n: number) => Math.min(Math.max(1, whole(n)), total)
  const now = clamp(value ?? own)
  // 같은 템플릿에서 두 번 눌러도 끝을 넘지 않게 — 그린 값이 아니라 마지막으로 보낸 값으로 센다
  const sent = useRef(now)
  useEffect(() => {
    sent.current = now
  }, [now])
  if (total < 1) return null
  const isLink = prevHref !== undefined || nextHref !== undefined
  const move = (step: number) => {
    const next = clamp(sent.current + step)
    if (next === sent.current) return
    sent.current = next
    if (value === undefined) setOwn(next)
    onChange?.(next)
    // 끝에 닿아 누른 버튼이 꺼지면 포커스가 body로 빠진다 — 가운데 글로
    if (next === 1 || next === total)
      requestAnimationFrame(() => {
        const a = document.activeElement
        if (
          !a ||
          a === document.body ||
          (root.current?.contains(a) && a.matches(":disabled"))
        )
          center.current?.focus()
      })
  }
  const prevIcon = <ChevronLeft size={16} data-icon="chevron-x" />
  const nextIcon = <ChevronRight size={16} data-icon="chevron-x" />
  const side = (dir: "prev" | "next") => {
    const href = dir === "prev" ? prevHref : nextHref
    const props = {
      variant: "outline" as const,
      startIcon: dir === "prev" ? prevIcon : undefined,
      endIcon: dir === "next" ? nextIcon : undefined,
      "data-dir": dir,
    }
    const text = dir === "prev" ? copy.prev : copy.next
    if (isLink)
      return href ? (
        <ButtonLink {...props} href={href}>
          {text}
        </ButtonLink>
      ) : (
        <span className="kui-prev-next-off" aria-hidden="true">
          <Button {...props} isDisabled>
            {text}
          </Button>
        </span>
      )
    const isEnd = dir === "prev" ? now <= 1 : now >= total
    return (
      <Button
        {...props}
        isDisabled={isEnd}
        onPress={() => move(dir === "prev" ? -1 : 1)}
      >
        {text}
      </Button>
    )
  }
  return (
    <nav
      {...domProps(rest, "prev-next")}
      ref={root}
      aria-label={copy.label}
      className="kui-prev-next"
    >
      {side("prev")}
      <span ref={center} tabIndex={-1} className="kui-prev-next-of">
        {copy.of(now, total)}
      </span>
      {side("next")}
    </nav>
  )
}
