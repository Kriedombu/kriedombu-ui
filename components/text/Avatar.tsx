"use client"

// 88 아바타 · 사람(명세 60의 88 · 05 60-12) — HeroUI Avatar(사진을 못 받으면 첫 글자). radius 8(9B — 동그라미 아님)
// 첫 글자는 앞뒤 빈칸을 떼고 첫 렌더 글자(이모지 · 결합 글자도 한 자), 비면 사람 그림. 그림은 장식 — 혼자 설 때만 isAlone으로 이름을 단다
// 원본: 어드민 kit/side-panel.tsx:63-75 · shell/user-menu.tsx:37-41 · 데모 데모.jsx:187 · 컴포넌트.css:54 · 102 · 423
import { Avatar as HeroAvatar } from "@heroui/react"
import { User } from "lucide-react"
import type { ReactNode } from "react"

import { graphemes } from "../core/count-text.ts"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"

/** sm 24(활동의 사람) · md 32(사용자 메뉴) · lg 40(데모 88) · text 이름 두 줄 높이(--b-lh + --x-lh, 활동 목록) */
export type AvatarSize = "sm" | "md" | "lg" | "text"

export type AvatarProps = DomProps & {
  /** 첫 글자를 만든다 */
  name: string
  /** 사진 */
  src?: string
  size?: AvatarSize
  /** 이름 글이 옆에 없을 때 — 그림에 이름(role=img)을 단다 */
  isAlone?: boolean
}

/** 앞뒤 빈칸을 뗀 첫 렌더 글자 — 비면 "" */
export function firstGrapheme(name: string) {
  const t = name.trim()
  if (!t) return ""
  return graphemes(t)[0] ?? ""
}

export function Avatar({
  name,
  src,
  size = "lg",
  isAlone = false,
  ...rest
}: AvatarProps) {
  const first = firstGrapheme(name)
  return (
    <HeroAvatar
      {...domProps(rest, "avatar")}
      data-size={size}
      className="kui-avatar"
      {...(isAlone
        ? { role: "img", "aria-label": name.trim() || undefined }
        : { "aria-hidden": true })}
    >
      {src && <HeroAvatar.Image src={src} alt="" className="kui-avatar-img" />}
      {/* 첫 글자는 DOM 글이 아니라 CSS 생성 글(data-initial) — 그림은 장식(aria-hidden)이거나 role=img 이름이라 읽히지 않는데,
          DOM 글이면 사람 버튼 · 링크의 「보이는 글」에 섞여 이름과 어긋난다(axe label-content-name-mismatch · WCAG 2.5.3 — 「정 정하늘 관리자」 ≠ 「사용자 메뉴: 정하늘 관리자」).
          axe는 보이는 글을 셀 때 aria-hidden을 보지 않고 글 노드만 센다 */}
      <HeroAvatar.Fallback
        className="kui-avatar-fallback"
        data-initial={first || undefined}
      >
        {first ? null : <User aria-hidden="true" />}
      </HeroAvatar.Fallback>
    </HeroAvatar>
  )
}

export type PersonProps = DomProps & {
  /** 사람 이름 — 글로 한 번 읽히고, 아바타의 첫 글자로도 쓴다(아바타는 읽지 않음) */
  name: string
  src?: string
  /** 이름 아래 보조 글 */
  description?: ReactNode
  /** 기본은 보조 글이 있으면 두 줄 높이(text), 없으면 sm */
  size?: AvatarSize
}

/** 아바타 + 이름 + 보조 — 이름은 글로 한 번만 읽힌다 */
export function Person({ name, src, description, size, ...rest }: PersonProps) {
  return (
    <span {...domProps(rest, "person")} className="kui-person">
      <Avatar
        name={name}
        src={src}
        size={size ?? (description ? "text" : "sm")}
      />
      <span className="kui-person-text">
        <span className="kui-person-name">{name}</span>
        {description != null && (
          <>
            <SrGap />
            <span className="kui-person-desc">{description}</span>
          </>
        )}
      </span>
      {/* 나란한 사람이 붙어 읽히지 않게(「구매 담당이서연」) */}
      <SrGap />
    </span>
  )
}
