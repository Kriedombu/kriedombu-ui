"use client"

// 76 현재 위치(명세 60의 76 · 05 60·70-8) — nav + HeroUI Breadcrumbs(ol의 영어 이름 「Breadcrumbs」를 nav와 같은 글로 오버라이드한다)
// page는 본문 위(웹, 줄바꿈), bar는 어드민 상단 바(줄바꿈 없음 · 마지막 항목만 줄어 말줄임 · 28자 + 「…」)
// 링크는 react-aria 링크라 AriaRouter(100) 안에서 앱의 이동. SetCrumb은 그 화면이 보이는 동안 상단 바(bar) 마지막 항목 글을 바꾼다 —
// parentHref를 주면 바로 위 항목(상위 화면)의 주소도 바꾼다: 상단 바가 상위 이동 하나뿐인 셸(AdminFrame — 결정 147)에서 목록의 조건(필터 · 페이지)을
// 복원해 돌아가게(이전 헤더 「뒤로」 + listBack이 하던 일)
// 원본: 웹 kit/page-crumbs.tsx:17-47 · 어드민 shell/topbar.tsx:18 · 56-84 · shell/crumb.tsx:9-35 · 데모 데모.jsx:175 · 복원-B.jsx:124-132 · 252
import { Breadcrumbs } from "@heroui/react"
import { ChevronRight } from "lucide-react"
import { useEffect, useState, useSyncExternalStore } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { graphemes } from "../core/count-text.ts"
import { domProps, type DomProps } from "../core/dom-props.ts"

export type Crumb = { label: string; href?: string }

export type BreadcrumbProps = DomProps & {
  /** 처음부터 지금 화면까지 — 마지막은 href 없이 */
  items: readonly Crumb[]
  placement?: "page" | "bar"
  /** 마지막 항목의 글자 수(그림 글자) — bar 기본 28 */
  lastMax?: number
  /** 이름 — 기본 breadcrumb(「현재 위치」) */
  label?: string
}

// 마지막 항목의 글 — 상단 바(레이아웃)는 화면의 데이터를 모르므로 작은 바깥 저장소로 잇는다. 패키지 사본이 둘이면 깨진다(피어 하나 —
// 설치 검사 check:copies가 kriedombu-ui 두 벌을 잡는다)
// 붙어 있는 SetCrumb을 모두 적고 마지막에 붙은 것의 글을 쓴다(react-side-effect의 「붙은 것 모두에서 다시 계산」 패턴). 떼면 제 것만 제거한다 —
// 하나뿐인 슬롯에 쓰고 떼면서 빈값으로 되돌리면 두 화면이 겹친 동안 남은 화면의 글까지 지운다(2026-12-01 breadcrumb/동1)
type Mark = { label: string; parentHref?: string }
const marks = new Map<symbol, Mark>()
let last: Mark | undefined
const subs = new Set<() => void>()
const emit = () => {
  last = [...marks.values()].at(-1)
  subs.forEach((f) => f())
}
const subscribe = (f: () => void) => {
  subs.add(f)
  return () => {
    subs.delete(f)
  }
}

const useMark = () =>
  useSyncExternalStore(
    subscribe,
    () => last,
    () => undefined
  )

/** SetCrumb이 정한 마지막 항목의 글(없으면 undefined) — 서버 첫 렌더는 늘 undefined */
export function useCrumbLast() {
  return useMark()?.label
}

/** 화면 안에 두면 그 화면이 보이는 동안 상단 바(`bar`) 현재 위치의 마지막 항목이 이 글이 된다 — 전체 이름은 화면 제목(h1)에.
 *  parentHref는 바로 위 항목(상위 화면)의 주소 — 온 목록의 조건을 복원할 때(listBack이 거른 주소). 둘이 붙어 있으면 나중에 붙은 것. 글이 바뀌어도 차례는 그대로 */
export function SetCrumb({
  label,
  parentHref,
}: {
  label: string
  parentHref?: string
}) {
  const [me] = useState(() => Symbol("SetCrumb"))
  useEffect(() => {
    marks.set(me, { label, parentHref })
    emit()
  }, [me, label, parentHref])
  useEffect(
    () => () => {
      marks.delete(me)
      emit()
    },
    [me]
  )
  return null
}

/** 그림 글자 n개까지 + 「…」 */
export function clipText(text: string, max: number) {
  const seg = graphemes(text)
  return seg.length > max ? seg.slice(0, max).join("") + "…" : text
}

export function Breadcrumb({
  items,
  placement = "page",
  lastMax,
  label,
  ...rest
}: BreadcrumbProps) {
  const copy = useCopy()
  const name = label ?? copy.breadcrumb
  // SetCrumb은 상단 바(bar)만 바꾼다 — 본문 위(page)는 화면이 items로 다 준다(원본: 어드민 shell/topbar.tsx만 useCrumbLast를 읽고 웹 kit/page-crumbs.tsx는 읽지 않음).
  // page까지 바꾸면 한 페이지의 다른 현재 위치(긴 글 줄바꿈)가 줄어 문서가 짧아지고 그 아래 버튼이 클릭 위치에서 비켜난다(2026-12-01 breadcrumb/동1)
  const set = useMark()
  const override = placement === "bar" ? set : undefined
  const max = lastMax ?? (placement === "bar" ? 28 : undefined)
  const list = items.map((c, i) => {
    if (i === items.length - 2 && override?.parentHref && c.href)
      return { ...c, href: override.parentHref }
    if (i !== items.length - 1) return c
    const text = override?.label ?? c.label
    return { ...c, label: max ? clipText(text, max) : text }
  })
  return (
    <nav
      {...domProps(rest, "breadcrumb")}
      data-placement={placement}
      aria-label={name}
      className="kui-breadcrumb"
    >
      <Breadcrumbs
        // 이름은 nav 하나에만 — ol에도 달면 「현재 위치」를 두 번 듣는다(결정 174 C3 · APG Breadcrumb).
        // react-aria는 이름이 없으면 영어 기본 이름을 달아 render로 지운다
        render={(p) => <ol {...p} aria-label={undefined} />}
        className="kui-crumbs"
        separator={
          <ChevronRight size={placement === "bar" ? 12 : 14} aria-hidden />
        }
      >
        {list.map((c, i) => {
          const last = i === list.length - 1
          return (
            <Breadcrumbs.Item
              key={`${i}-${c.label}`}
              href={last ? undefined : c.href}
            >
              {last ? (
                // 지금 위치는 aria-current만 — react-aria는 role=link + aria-disabled로 그려 NVDA가 「사용불가」로 읽는다(결정 174 B4).
                // 클래스 · data-current · data-disabled는 react-aria가 그리던 것 그대로(모양 같음)
                () => (
                  <span
                    data-slot="link"
                    className="link breadcrumbs__link"
                    aria-current="page"
                    data-current="true"
                    data-disabled="true"
                  >
                    <span className="kui-crumb-text">{c.label}</span>
                  </span>
                )
              ) : (
                <span className="kui-crumb-text">{c.label}</span>
              )}
            </Breadcrumbs.Item>
          )
        })}
      </Breadcrumbs>
    </nav>
  )
}
