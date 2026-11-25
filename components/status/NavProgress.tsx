"use client"

// 72 이동 막대 — 대런 웹 nav-progress.tsx + 어드민의 useNavBusy. 앱 뿌리에 하나
// 같은 사이트 링크를 문서 잡기 단계에서 본다(앱 링크가 bubble에서 preventDefault하므로). 150ms 뒤 보이고, 주소가 바뀌면 바로, 15초면 거둔다
import { useEffect, useState } from "react"

import { useNavBusyCount } from "../behavior/nav-busy.ts"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"

const DELAY = 150
const GIVE_UP = 15_000

/** run은 시작마다 새로, again은 도는 중의 다시 누름마다 — 다시 누르면 시간만 처음부터 센다(깜박이지 않게 보임은 그대로) */
type Go = { run: number; again: number } | null
const next = (go: Go, last: number): Go =>
  go
    ? { run: go.run, again: go.again + 1 }
    : { run: last + 1, again: 0 }

/** 누른 때부터 — 150ms 뒤 켜지고 15초 뒤 거둔다 */
function useShown(go: Go) {
  const [late, setLate] = useState(0)
  const [over, setOver] = useState("")
  const run = go?.run
  const key = go ? `${go.run}:${go.again}` : ""
  useEffect(() => {
    if (run === undefined) return
    const show = setTimeout(() => setLate(run), DELAY)
    return () => clearTimeout(show)
  }, [run])
  useEffect(() => {
    if (!key) return
    const stop = setTimeout(() => setOver(key), GIVE_UP)
    return () => clearTimeout(stop)
  }, [key])
  return run !== undefined && late === run && over !== key
}

/** 쪽 열쇠 — 해시는 보지 않는다 */
const pageOf = (u: URL | Location) => {
  const q = new URLSearchParams(u.search).toString()
  return q ? `${u.pathname}?${q}` : u.pathname
}

export type NavProgressProps = DomProps & {
  /** 경로 + 질의 — 바뀌면 옮겨진 것 */
  currentKey: string
}

export function NavProgress({ currentKey, ...rest }: NavProgressProps) {
  const copy = useCopy()
  const busy = useNavBusyCount()
  const [link, setLink] = useState<{ go: Go; last: number }>({
    go: null,
    last: 0,
  })
  const [list, setList] = useState<{ go: Go; last: number; busy: number }>({
    go: null,
    last: 0,
    busy: 0,
  })
  // 옮겨졌다 — 누른 것을 지운다. 남기면 15초 안에 뒤로 가기로 돌아왔을 때 요청 없이 돈다(대런 웹 사람 손 시험 ⑦)
  const [seen, setSeen] = useState(currentKey)
  if (seen !== currentKey) {
    setSeen(currentKey)
    if (link.go) setLink({ ...link, go: null })
  }
  if (list.busy !== busy) {
    const go =
      busy === 0 ? null : busy > list.busy ? next(list.go, list.last) : list.go
    setList({ go, last: go?.run ?? list.last, busy })
  }

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      )
        return
      const a = (e.target as Element | null)?.closest?.("a[href]")
      if (!(a instanceof HTMLAnchorElement)) return
      if ((a.target && a.target !== "_self") || a.hasAttribute("download"))
        return
      if (a.getAttribute("aria-disabled") === "true") return
      const url = new URL(a.href, location.href)
      if (url.origin !== location.origin) return
      if (pageOf(url) === pageOf(location)) return
      setLink((v) => {
        const go = next(v.go, v.last)
        return { go, last: go?.run ?? v.last }
      })
    }
    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [])

  const isLink = useShown(link.go)
  const isList = useShown(list.go)
  const moving = isLink || isList
  return (
    <>
      <div
        role="status"
        data-slot="nav-progress-status"
        className="kui-sr-only"
      >
        {moving ? copy.nav.loading : ""}
      </div>
      {moving && (
        <div
          {...domProps(rest)}
          data-slot="nav-progress"
          data-print-hide=""
          aria-hidden="true"
          className="kui-nav-progress"
        >
          <i className="kui-nav-progress-bar" />
        </div>
      )}
    </>
  )
}
