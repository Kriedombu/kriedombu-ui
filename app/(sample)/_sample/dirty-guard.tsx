"use client"

// 떠날 때 안내(61)를 폼에 — 61의 formRef 꼴은 칸의 value ≠ defaultValue로 바뀜을 재는데, 13 Field처럼 안에서 조절되는 입력은
// React가 value 속성(defaultValue)을 값과 함께 바꿔 늘 같게 보인다(잼 — 보고 줄). 그래서 화면은 isDirty 꼴로 입력 사건을 센다
import { useRef, useState } from "react"
import { useLeaveGuard } from "kriedombu-ui"

/** 61이 뒤로 가기를 잡으려고 더해 둔 기록 칸을 걷는 동안(history.back — 비동기) 기다리는 길이 */
const WALK_MS = 400

export function useDirtyGuard() {
  const [dirty, setDirty] = useState(false)
  const g = useLeaveGuard({ isDirty: dirty })
  const leaving = useRef(false)
  return {
    /** 폼의 onInput — 글자 칸 · 체크 · 라디오 */
    onInput: () => {
      if (!leaving.current) setDirty(true)
    },
    /** 입력 사건이 없는 값(선택 칸 · 주소 찾기) */
    mark: () => setDirty(true),
    /** 저장 뒤 그 화면에 머묾 · 취소 */
    clear: () => {
      g.clear()
      setDirty(false)
    },
    /** 저장 뒤 다른 화면으로(replace) — 더해 둔 기록 칸을 다 걷은 뒤에 옮긴다. 먼저 옮기면 걷는 뒤로 가기가 폼으로 되돌린다 */
    leave: (go: () => void) => {
      leaving.current = true
      let gone = false
      const run = () => {
        if (gone) return
        gone = true
        window.removeEventListener("popstate", run)
        go()
      }
      window.addEventListener("popstate", run)
      g.clear()
      setDirty(false)
      setTimeout(run, WALK_MS)
    },
  }
}
