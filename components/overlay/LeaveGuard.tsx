"use client"

// 61 이탈 확인 다이얼로그 — 앱 루트에 하나. 폼은 useLeaveGuard(behavior), 저장소는 behavior/leave-guard-store.ts
// 이 다이얼로그가 없으면 useLeaveGuard만으로는 묻지 않고 옮긴다(admin-web D8 보고 — README 설치 섹션에 항목이 없었다). 개발 때는 저장소가 알린다
import { useEffect, useSyncExternalStore } from "react"

import {
  goAway,
  isAsking,
  leaveOpener,
  setNavigate,
  stayHere,
  subscribeLeave,
  watchLeave,
  type Navigate,
} from "../behavior/leave-guard-store.ts"
import { useCopy } from "../copy/copy-context.tsx"
import type { DomProps } from "../core/dom-props.ts"
import { ConfirmInner } from "./ConfirmDialog.tsx"

export type LeaveGuardProps = DomProps & {
  /** 앱의 라우터 — NextRouter 안이면 주지 않는다(NextRouter가 Next 라우터로 잇는다 · 루트 레이아웃의 서버 컴포넌트에 그대로 둔다). 주면 그것으로 옮긴다 */
  navigate?: Navigate
}

const never = () => false

/** @root 앱 루트에 하나 — 없으면 useLeaveGuard의 떠날 때 다이얼로그가 뜨지 않는다(docs/getting-started.md 5절 · check:usage ⑪) */
export function LeaveGuard({ navigate, ...rest }: LeaveGuardProps) {
  const copy = useCopy()
  const isOpen = useSyncExternalStore(subscribeLeave, isAsking, never)
  useEffect(() => {
    if (navigate) setNavigate(navigate)
  }, [navigate])
  useEffect(watchLeave, [])
  return (
    <ConfirmInner
      {...rest}
      data-leave="screen"
      isOpen={isOpen}
      onOpenChange={(v) => {
        // 「떠나기」 뒤에는 이미 묻는 것이 없다
        if (!v && isAsking()) stayHere()
      }}
      icon="warning"
      tone="primary"
      title={copy.leave.title}
      cancel={copy.leave.stay}
      action={copy.leave.go}
      opener={leaveOpener}
      onConfirm={goAway}
    >
      {copy.leave.body}
    </ConfirmInner>
  )
}
