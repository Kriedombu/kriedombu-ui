"use client"

// 92의 삭제 확인 창 — 56 ConfirmDialog가 닫히기 전의 임시 자리(패키지 밖으로 내보내지 않는다).
// 56이 닫히면 주 세션이 이 파일을 ConfirmDialog로 바꾼다. 규칙은 00-공통 7: 단추로만 닫힘(× · Esc · 바깥 없음) · 처리 중에는 단추도 잠김
import { AlertDialog } from "@heroui/react"
import { useState, type ReactNode } from "react"

import { Button } from "../button/Button.tsx"
import { useScopeAttrs } from "../core/scope.tsx"

export function RemoveConfirm({
  isOpen,
  title,
  body,
  action,
  cancel,
  onClose,
  onConfirm,
}: {
  isOpen: boolean
  title: string
  body: ReactNode
  action: string
  cancel: string
  onClose: () => void
  onConfirm: () => Promise<void>
}) {
  const scope = useScopeAttrs()
  const [busy, setBusy] = useState(false)
  return (
    <AlertDialog.Backdrop
      isOpen={isOpen}
      onOpenChange={(o) => !o && !busy && onClose()}
      isDismissable={false}
      isKeyboardDismissDisabled
      {...scope}
    >
      <AlertDialog.Container>
        <AlertDialog.Dialog
          data-slot="confirm-dialog"
          className="kui-photo-confirm"
        >
          <AlertDialog.Header>
            <AlertDialog.Heading className="kui-photo-confirm-title">
              {title}
            </AlertDialog.Heading>
          </AlertDialog.Header>
          <AlertDialog.Body className="kui-photo-confirm-body">
            {body}
          </AlertDialog.Body>
          <AlertDialog.Footer className="kui-photo-confirm-foot">
            <Button variant="outline" isDisabled={busy} onPress={onClose}>
              {cancel}
            </Button>
            <Button
              variant="danger"
              isPending={busy}
              onPress={async () => {
                setBusy(true)
                try {
                  await onConfirm()
                } finally {
                  setBusy(false)
                  onClose()
                }
              }}
            >
              {action}
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Dialog>
      </AlertDialog.Container>
    </AlertDialog.Backdrop>
  )
}
