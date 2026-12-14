"use client"

// 지금 주소에 해당하는 메뉴 링크 하나(명세 60의 80 currentHref) — 80 · 81이 함께 쓴다
// 원본: 웹 components/site/site-nav.tsx:29-54
import {
  createContext,
  createElement,
  useContext,
  useSyncExternalStore,
  type ReactElement,
  type ReactNode,
} from "react"

/** 쿼리 없는 링크는 같은 경로나 그 아래, 쿼리 붙은 링크는 같은 경로 + 그 쿼리가 모두 있을 때.
 *  맞는 것 가운데 경로가 긴 것 → 쿼리가 많은 것 → 앞의 것. 해시 링크는 고르지 않는다 */
export function currentHref(
  hrefs: readonly string[],
  pathname: string,
  search: URLSearchParams | string = ""
) {
  const here = new URLSearchParams(search)
  let best: { href: string; path: number; query: number } | null = null
  for (const href of hrefs) {
    if (!href.startsWith("/") || href.includes("#")) continue
    const [rawPath, rawQuery = ""] = href.split("?")
    const path = rawPath.replace(/\/+$/, "") || "/"
    const query = [...new URLSearchParams(rawQuery)]
    const hit = query.length
      ? pathname === path && query.every(([k, v]) => here.getAll(k).includes(v))
      : path === "/"
        ? pathname === "/"
        : pathname === path || pathname.startsWith(`${path}/`)
    if (!hit) continue
    if (
      !best ||
      path.length > best.path ||
      (path.length === best.path && query.length > best.query)
    )
      best = { href, path: path.length, query: query.length }
  }
  return best?.href ?? null
}

export type NavLocationValue = { pathname: string; search?: string }

const NavLocationContext = createContext<NavLocationValue | null>(null)

/** 앱이 지금 주소를 준다(Next면 usePathname · useSearchParams) — 화면을 옮겨도 다시 그려지지 않는 셸이 지금 위치를 따라간다 */
export function NavLocation({
  value,
  children,
}: {
  /** 지금 주소 — pathname과(있으면) search. null이면 셸이 브라우저 주소를 읽는다 */
  value: NavLocationValue | null
  children?: ReactNode
}): ReactElement {
  return createElement(NavLocationContext.Provider, { value }, children)
}

const subscribe = (f: () => void) => {
  addEventListener("popstate", f)
  return () => removeEventListener("popstate", f)
}
const read = () => location.pathname + location.search

/** 지금 주소 — NavLocation이 없으면 브라우저 주소(서버 첫 렌더는 없음 → 지금 위치 없음) */
export function useNavLocation(): NavLocationValue | null {
  const given = useContext(NavLocationContext)
  const href = useSyncExternalStore(subscribe, read, () => null)
  if (given) return given
  if (href == null) return null
  const i = href.indexOf("?")
  return i < 0
    ? { pathname: href }
    : { pathname: href.slice(0, i), search: href.slice(i) }
}

/** current를 주면 그것, 아니면 지금 주소로 고른다 */
export function useCurrent(
  hrefs: readonly string[],
  current: string | null | undefined
) {
  const loc = useNavLocation()
  if (current !== undefined) return current
  return loc ? currentHref(hrefs, loc.pathname, loc.search) : null
}
