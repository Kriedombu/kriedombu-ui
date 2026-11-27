"use client"

// 입력 앞뒤 붙임(명세 109) — 13 · 15 · 24의 상자. 글이면 흐린 글(길면 부모의 40%까지 · 말줄임 · 풍선), 단추면 초점이 입력으로 튀지 않게 막는다
import { InputGroup as HeroInputGroup } from "@heroui/react"
import type { ReactNode, Ref } from "react"

import { domProps, type DomProps } from "../core/dom-props.ts"
import { Truncate } from "../text/Truncate.tsx"

export type InputGroupProps = DomProps & {
  prefix?: ReactNode
  suffix?: ReactNode
  /** 앞 붙임의 id(이름에 잇는다) · 뒤 붙임의 id(설명에 잇는다) */
  prefixId?: string
  suffixId?: string
  placeholder?: string
  inputRef?: Ref<HTMLInputElement>
  /** 이름표 칸(13) 없이 혼자 쓸 때 안쪽 입력의 읽는 이름 — 칸 안에서는 칸의 이름표가 잇는다(05-사람 14) */
  inputLabel?: string
  /** 수 — 오른쪽 맞춤 · 같은 폭 숫자 */
  isNumeric?: boolean
  /** 글 붙임과 입력 사이의 선 — 금액의 단위(15)는 없다 */
  hasLine?: boolean
  /** 칸이 비활성 — 흐린 붙임이 쓸 수 없는 칸의 글임을 알린다(흐림은 칸이) */
  isDisabled?: boolean
  /** 입력 대신 그릴 것(react-aria Input) — 주지 않으면 감싼 TextField의 입력 */
  children?: ReactNode
}

function Affix({
  id,
  side,
  hasLine,
  isDisabled,
  children,
}: {
  id?: string
  side: "prefix" | "suffix"
  hasLine: boolean
  isDisabled?: boolean
  children: ReactNode
}) {
  const isText = isAffixText(children)
  const Part = side === "prefix" ? HeroInputGroup.Prefix : HeroInputGroup.Suffix
  return (
    <Part
      className="kui-affix"
      data-side={side}
      data-kind={isText ? "text" : "node"}
      data-line={hasLine ? undefined : "none"}
      aria-disabled={isDisabled || undefined}
      // HeroUI InputGroup은 안쪽 누름을 모두 입력 초점으로 돌린다 — 단추는 자기 초점을 지킨다
      onClick={isText ? undefined : (e) => e.stopPropagation()}
    >
      {isText ? (
        <Truncate id={id}>{String(children)}</Truncate>
      ) : (
        <span id={id} className="kui-affix-node">
          {children}
        </span>
      )}
    </Part>
  )
}

export const isAffixText = (v: ReactNode): v is string | number =>
  typeof v === "string" || typeof v === "number"
const has = (v: ReactNode) =>
  v !== undefined && v !== null && v !== false && v !== ""

export function InputGroup({
  prefix,
  suffix,
  prefixId,
  suffixId,
  placeholder,
  inputRef,
  inputLabel,
  isNumeric,
  hasLine = true,
  isDisabled,
  children,
  ...rest
}: InputGroupProps) {
  return (
    <HeroInputGroup
      {...domProps(rest)}
      data-slot={(rest["data-slot"] as string | undefined) ?? "input-group"}
      className="kui-box kui-input-group"
    >
      {has(prefix) && (
        <Affix
          id={prefixId}
          side="prefix"
          hasLine={hasLine}
          isDisabled={isDisabled}
        >
          {prefix}
        </Affix>
      )}
      {children ?? (
        <HeroInputGroup.Input
          ref={inputRef}
          placeholder={placeholder}
          aria-label={inputLabel}
          data-focus-target=""
          data-numeric={isNumeric ? "" : undefined}
          data-before-affix={has(suffix) ? "" : undefined}
          className="kui-input-inner"
        />
      )}
      {has(suffix) && (
        <Affix
          id={suffixId}
          side="suffix"
          hasLine={hasLine}
          isDisabled={isDisabled}
        >
          {suffix}
        </Affix>
      )}
    </HeroInputGroup>
  )
}
