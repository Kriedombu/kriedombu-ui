"use client"

// 61 떠날 때 안내의 창 — 앱 뿌리에 하나. 폼은 useLeaveGuard(behavior), 저장소는 behavior/leave-guard-store.ts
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
  /** 앱의 라우터 */
  navigate: Navigate
}

const never = () => false

export function LeaveGuard({ navigate, ...rest }: LeaveGuardProps) {
  const copy = useCopy()
  const isOpen = useSyncExternalStore(subscribeLeave, isAsking, never)
  useEffect(() => setNavigate(navigate), [navigate])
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
