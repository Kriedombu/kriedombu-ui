"use client"

// 57 폼 다이얼로그 · 안내 다이얼로그 — Esc · 바깥 · ×로 닫힌다. 바뀐 것이 있으면 넷(Esc · 바깥 · × · 취소) 모두 안내를 거친다(명세 50 공통 가 2).
// 필드 검사와 거절 처리는 대런 웹 order-actions.tsx · 어드민 suspend-dialogs.tsx에서, 닫는 법은 판정에서
import { Modal } from "@heroui/react"
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
  type RefObject,
} from "react"

import { holdAsk, useLeaveGuard } from "../behavior/leave-guard-store.ts"
import { Button, type SpinnerPlacement } from "../button/Button.tsx"
import { ButtonGroup } from "../button/ButtonGroup.tsx"
import { WithReason } from "../button/with-reason.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { useScopeAttrs } from "../core/scope.tsx"
import {
  ConfirmInner,
  isThenable,
  useFailure,
  usePendingEnd,
} from "./ConfirmDialog.tsx"
import {
  DialogAlert,
  DialogBody,
  DialogLife,
  DialogX,
  OverlayTrigger,
  useFieldLock,
  type DialogError,
} from "./dialog-parts.tsx"
import { useOverlay, type OverlayProps } from "./use-overlay.ts"
import { useRenderState } from "../core/render-state.ts"

type Common = DomProps &
  OverlayProps & {
    /** 다이얼로그 제목 — 다이얼로그의 이름 */
    title: ReactNode
    children: ReactNode
    /** 폼 다이얼로그에서는 버튼 그룹 왼쪽, 안내 다이얼로그에서는 아래 줄 */
    footer?: ReactNode
    /** 연 버튼이 사라졌을 때 포커스가 갈 위치(없으면 본문) */
    returnFocus?: RefObject<HTMLElement | null>
    /** 제목 아래 한 줄 설명 — 다이얼로그의 설명(aria-describedby · Radix Dialog.Description) */
    description?: ReactNode
    /** × 이름 — 없으면 제목이 글이면 「{제목} 닫기」, 아니면 「창 닫기」 */
    closeLabel?: string
    /** 너비 — default 448(--kui-form-max) · wide 800(--kui-dialog-wide — 그림 · 움직이는 예시를 보이는 안내). 좁은 화면은 둘 다 화면 안 */
    size?: "default" | "wide"
  }
export type FormDialogProps = Common &
  (
    | {
        kind?: "form"
        /** 끝나면 닫히고, 던지면 열린 채 */
        onSubmit: (e: FormEvent<HTMLFormElement>) => void | Promise<unknown>
        /** 참이면 닫을 때 이탈 확인 */
        isDirty?: boolean
        /** 쓰는 쪽이 정하면 안의 상태를 쓰지 않는다 — 처리 중이 끝나면(error가 없으면) 닫힌다 */
        isPending?: boolean
        pendingLabel?: string
        /** 처리 중 글 옆 스피너의 위치(1 Button spinnerPlacement) */
        spinnerPlacement?: SpinnerPlacement
        submitLabel?: string
        cancel?: string
        /** 되돌릴 수 없는 입력(정지 · 취소 요청)은 danger */
        tone?: "primary" | "danger"
        /** 거절 이유 — 본문 끝 */
        error?: DialogError | null
        /** 보내기 잠금 — 저장 버튼 누름 · 필드의 Enter 모두 보내지 않음 */
        isSubmitDisabled?: boolean
        /** 잠근 이유 — 저장 버튼 아래 보이는 글. 있으면 버튼은 흐린 채 포커스를 받고 이유와 함께 읽힘(없으면 비활성) */
        disabledReason?: string
      }
    | { kind: "info"; onSubmit?: undefined }
  )
type FormProps = Extract<FormDialogProps, { kind?: "form" }>

const isDev = process.env.NODE_ENV !== "production"

const FIELD = [
  "[data-focus-target]",
  'input:not([type="hidden"], :disabled, [tabindex="-1"])',
  "textarea:not(:disabled)",
  'select:not(:disabled, [tabindex="-1"])',
  '[contenteditable="true"]',
  "button:not(:disabled)",
].join()

function FormContent({
  children,
  footer,
  onSubmit,
  isPending,
  pendingLabel,
  spinnerPlacement,
  submitLabel,
  cancel,
  tone = "primary",
  error,
  isSubmitDisabled = false,
  disabledReason,
  isWorking,
  setBusy,
  onDone,
  onCancel,
  onField,
}: FormProps & {
  isWorking: boolean
  setBusy: (v: boolean) => void
  onDone: () => void
  onCancel: () => void
  onField: (el: HTMLElement) => void
}) {
  const copy = useCopy()
  const content = useRef<HTMLDivElement>(null)
  const running = useRef(false)
  const latestError = useRef(error)
  useEffect(() => {
    latestError.current = error
  }, [error])
  const failure = useFailure(content, error, isWorking)
  const pendingEnd = usePendingEnd(isPending)
  useFieldLock(content, isWorking)

  // 처음 포커스는 첫 필드 — 앱이 autoFocus를 준 필드가 있으면 그대로
  useEffect(() => {
    const el = content.current
    if (!el || el.contains(document.activeElement)) return
    el.querySelector<HTMLElement>(FIELD)?.focus()
  }, [])

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    // 안에서 연 다른 다이얼로그의 폼이 낸 것은 이 폼의 일이 아니다(포털도 React 트리로 올라온다)
    if (e.target !== e.currentTarget) return
    e.preventDefault()
    // 잠금 — aria-disabled 버튼의 누름 · 필드의 Enter(암묵 제출)도 여기로 온다
    if (isSubmitDisabled || running.current || isWorking) return
    running.current = true
    failure.start()
    setBusy(true)
    let isOk = false
    try {
      const r = onSubmit(e)
      if (isThenable(r)) {
        await r
        isOk = true
      } else if (isPending !== undefined) {
        await pendingEnd()
        isOk = !latestError.current
      } else isOk = true
    } catch {
      // 열린 채 둔다 — 값은 그대로, 이유는 error나 필드의 오류로
    }
    running.current = false
    setBusy(false)
    if (isOk) onDone()
    else failure.fail()
  }

  // 잠근 이유가 있으면 페이지 템플릿 주요 액션과 같은 패턴 — 흐린 채 포커스를 받고 이유와 함께 읽힘. 이유가 없으면 비활성
  const reason = isSubmitDisabled && disabledReason ? disabledReason : undefined
  const buttons = (reasonId?: string) => (
    <ButtonGroup>
      <Button
        variant="outline"
        data-slot="form-cancel"
        isDisabled={isWorking}
        onPress={onCancel}
      >
        {cancel ?? copy.form.cancel}
      </Button>
      <Button
        type="submit"
        variant={tone === "danger" ? "danger" : "primary"}
        data-slot="form-submit"
        {...(reasonId
          ? {
              "aria-disabled": "true",
              "aria-describedby": reasonId,
              "data-blocked": "",
            }
          : { isDisabled: (isSubmitDisabled && !isWorking) || undefined })}
        isPending={isWorking}
        pendingLabel={pendingLabel ?? copy.form.pending}
        showPendingLabel
        spinnerPlacement={spinnerPlacement}
      >
        {submitLabel ?? copy.form.save}
      </Button>
    </ButtonGroup>
  )

  return (
    <form
      noValidate
      className="kui-dialog-form"
      onSubmit={(e) => void submit(e)}
    >
      <DialogBody className="kui-dialog-body" bodyRef={content}>
        <div
          className="kui-dialog-fields"
          onFocus={(e) => onField(e.target as HTMLElement)}
        >
          {children}
        </div>
        <DialogAlert error={failure.shown} />
      </DialogBody>
      <Modal.Footer className="kui-dialog-footer">
        {footer && <div className="kui-dialog-extra">{footer}</div>}
        {reason ? (
          <WithReason
            slot="form-submit-reason"
            reason={reason}
            render={buttons}
          />
        ) : (
          buttons()
        )}
      </Modal.Footer>
    </form>
  )
}

/** 폼 다이얼로그 · 안내 다이얼로그(kind="info") */
export function FormDialog(props: FormDialogProps) {
  const {
    trigger,
    isOpen,
    defaultOpen,
    onOpenChange,
    title,
    children,
    footer,
    returnFocus,
    description,
    closeLabel,
    size = "default",
    ...rest
  } = props
  const form = props.kind === "info" ? null : props
  const copy = useCopy()
  const scope = useScopeAttrs()
  const [busy, setBusy] = useState(false)
  const [isAsking, setAsking] = useRenderState(false)
  const lastField = useRef<HTMLElement | null>(null)
  const descId = useId()
  // × 이름 — 스크린 리더 목록에서 바닥의 취소와 갈리게 제목을 붙인다(58 드로어와 같은 패턴)
  const xLabel =
    closeLabel ??
    (typeof title === "string" ? copy.form.closeOf(title) : copy.form.close)
  const cancelText = form?.cancel
  useEffect(() => {
    if (!isDev || cancelText === undefined) return
    // 보내지 않고 닫는 버튼은 「취소」(Carbon Modal) — ×의 이름 · 이탈 확인의 닫기와 같은 글이면 둘이 한 이름으로 걸린다
    if (cancelText === xLabel || cancelText === copy.form.leaveGo)
      console.warn(
        `kriedombu-ui FormDialog: cancel 「${cancelText}」이 × 이름(「${xLabel}」) · 이탈 확인의 「${copy.form.leaveGo}」와 겹칩니다 — 보내지 않고 닫는 버튼은 기본 「${copy.form.cancel}」을 쓰십시오(Carbon Modal).`
      )
  }, [cancelText, xLabel, copy])
  // 앱이 준 설명 이름 뒤에 제목 아래 설명
  const describedBy =
    [rest["aria-describedby"], description ? descId : undefined]
      .filter((x) => x !== undefined && x !== false && x !== "")
      .join(" ") || undefined
  const isLeaving = useRef(false)
  const isWorking = form ? (form.isPending ?? busy) : false
  const isDirty = Boolean(form?.isDirty)

  const overlay = useOverlay({
    trigger,
    isOpen,
    defaultOpen,
    onOpenChange,
    returnFocus,
    isLocked: isWorking,
    onCloseRequest: () => {
      if (!isDirty) return false
      setAsking(true)
      return true
    },
  })
  if (!overlay.open && isAsking) setAsking(false)
  useEffect(() => {
    if (overlay.open) return
    isLeaving.current = false
    lastField.current = null
  }, [overlay.open])
  // 브라우저를 떠나는 것 · 뒤로 가기는 61이 묻는다(안내는 하나만)
  useLeaveGuard({ isDirty: overlay.open && isDirty })
  useEffect(() => {
    if (isAsking) return holdAsk()
  }, [isAsking])

  return (
    <OverlayTrigger
      trigger={trigger}
      anchor={overlay.anchor}
      isOpen={overlay.open}
      onOpenChange={overlay.request}
    >
      <Modal.Backdrop
        {...scope}
        {...(!trigger && {
          isOpen: overlay.open,
          onOpenChange: overlay.request,
        })}
        isDismissable
        className="kui-backdrop"
      >
        <Modal.Container placement="center" className="kui-dialog-container">
          <Modal.Dialog
            {...domProps(rest, "form-dialog")}
            aria-describedby={describedBy}
            data-kind={form ? "form" : "info"}
            data-size={size}
            className="kui-dialog"
          >
            <DialogLife onElement={overlay.setDialog} />
            <DialogX label={xLabel} isDisabled={isWorking} />
            <Modal.Header className="kui-dialog-header" data-close="">
              <Modal.Heading className="kui-dialog-title">
                {title}
              </Modal.Heading>
            </Modal.Header>
            {description && (
              <p
                id={descId}
                className="kui-dialog-desc"
                data-slot="dialog-description"
              >
                {description}
              </p>
            )}
            {form ? (
              <FormContent
                {...form}
                isWorking={isWorking}
                setBusy={setBusy}
                onDone={overlay.close}
                onCancel={() => overlay.request(false)}
                onField={(el) => {
                  lastField.current = el
                }}
              />
            ) : (
              <>
                <DialogBody className="kui-dialog-body">
                  <div className="kui-dialog-text">{children}</div>
                </DialogBody>
                {footer && (
                  <Modal.Footer className="kui-dialog-footer">
                    <ButtonGroup>{footer}</ButtonGroup>
                  </Modal.Footer>
                )}
              </>
            )}
            {/* 다이얼로그 위의 안내 — 이 다이얼로그 안에 두어야 포커스가 위 다이얼로그에만 돈다 */}
            <ConfirmInner
              data-leave="dialog"
              isOpen={isAsking}
              onOpenChange={setAsking}
              icon="warning"
              tone="primary"
              title={copy.form.leaveTitle}
              cancel={copy.form.leaveStay}
              action={copy.form.leaveGo}
              opener={() => lastField.current}
              isRefocusOff={() => isLeaving.current}
              onConfirm={() => {
                isLeaving.current = true
                overlay.close()
              }}
            >
              {copy.form.leaveBody}
            </ConfirmInner>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </OverlayTrigger>
  )
}
