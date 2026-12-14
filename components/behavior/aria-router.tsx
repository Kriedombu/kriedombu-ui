"use client"

// HeroUI · react-aria 링크와 안쪽 글 링크를 앱의 이동으로 잇고 로캘을 고정한다(명세 100). 루트에 한 번
import {
  createContext,
  useContext,
  useLayoutEffect,
  useMemo,
  type AnchorHTMLAttributes,
  type ElementType,
  type ReactNode,
  type Ref,
} from "react"
import { I18nProvider, RouterProvider } from "react-aria-components"

import { guardGhostClicks } from "./ghost-click.ts"
import { requestLeave } from "./leave-guard-store.ts"

export type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  ref?: Ref<HTMLAnchorElement>
  /** <a>의 title — 포인터를 올리면 브라우저가 띄우는 보조 글. 링크의 이름은 안쪽 글이 정한다(이 값으로 대신하지 않는다) */
  title?: AnchorHTMLAttributes<HTMLAnchorElement>["title"]
  /** <a>로 그대로 넘긴다 — HTML 속성 형에서 물려받았고 링크에는 바뀌는 값이 없어 쓸 일이 없다 */
  onChange?: AnchorHTMLAttributes<HTMLAnchorElement>["onChange"]
  /** 앱 링크의 이동 뒤 위치(Next의 scroll) — 기본 링크에는 전달하지 않는다 */
  scroll?: boolean
  prefetch?: boolean
  /** 기록을 더하지 않고 바꾼다 — 기본 링크에는 전달하지 않는다 */
  replace?: boolean
}

type Value = { link: ElementType | null; timeZone: string }
const LinkContext = createContext<Value>({ link: null, timeZone: "Asia/Seoul" })

export function AriaRouter({
  navigate,
  link = null,
  locale = "ko-KR",
  timeZone = "Asia/Seoul",
  children,
}: {
  /** 앱의 클라이언트 이동 — 이탈 확인을 거쳐 불린다 */
  navigate: (href: string) => void
  /** 안쪽 글 링크를 그릴 앱의 링크 컴포넌트(Next의 Link) */
  link?: ElementType | null
  locale?: string
  timeZone?: string
  children: ReactNode
}) {
  const value = useMemo(() => ({ link, timeZone }), [link, timeZone])
  // 고스트 클릭 막기(ghost-click.ts) — 앱 루트에 한 번. 레이아웃 효과라 자식의 효과(이탈 확인의 클릭 듣개)보다 먼저 듣는다
  useLayoutEffect(() => guardGhostClicks(), [])
  return (
    <I18nProvider locale={locale}>
      <RouterProvider
        navigate={(href) => requestLeave(() => navigate(String(href)))}
      >
        <LinkContext.Provider value={value}>{children}</LinkContext.Provider>
      </RouterProvider>
    </I18nProvider>
  )
}

export const useTimeZone = () => useContext(LinkContext).timeZone

const isInner = (href: string | undefined) =>
  Boolean(href && href.startsWith("/") && !href.startsWith("//"))

/** 안쪽 주소는 앱의 링크 컴포넌트, 바깥 · 새 탭 · 내려받기는 <a> */
export function AppLink({ scroll, prefetch, replace, ...props }: LinkProps) {
  const { link: Link } = useContext(LinkContext)
  const plain =
    !Link ||
    !isInner(props.href) ||
    props.download !== undefined ||
    (props.target !== undefined && props.target !== "_self")
  if (plain) return <a {...props} />
  return (
    <Link
      {...props}
      {...(scroll !== undefined && { scroll })}
      {...(prefetch !== undefined && { prefetch })}
      {...(replace !== undefined && { replace })}
    />
  )
}
