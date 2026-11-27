"use client"

// 떠날 때 안내(61)를 폼에 — 61의 formRef 꼴은 칸의 value ≠ defaultValue로 바뀜을 재는데, 13 Field처럼 안에서 조절되는 입력은
// React가 value 속성(defaultValue)을 값과 함께 바꿔 늘 같게 보인다(잼 — 보고 줄). 그래서 화면은 isDirty 꼴로 입력 사건을 센다
import { useState } from "react"
import { useLeaveGuard } from "kriedombu-ui"

export function useDirtyGuard() {
  const [dirty, setDirty] = useState(false)
  const g = useLeaveGuard({ isDirty: dirty })
  return {
    /** 폼의 onInput — 글자 칸 · 체크 · 라디오 */
    onInput: () => setDirty(true),
    /** 입력 사건이 없는 값(선택 칸 · 주소 찾기) */
    mark: () => setDirty(true),
    /** 저장 · 취소 뒤 */
    clear: () => {
      setDirty(false)
      g.clear()
    },
  }
}
