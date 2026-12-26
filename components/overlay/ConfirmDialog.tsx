"use client"

// 56 확인 다이얼로그 — 버튼으로만 닫힌다(× 없음 · Esc와 바깥도 막음). 대런 웹 · 어드민 components/kit/confirm.tsx · 복원-D 56r
import { AlertDialog } from "@heroui/react"
import {
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react"

import { focusFirstError } from "../behavior/forms.ts"
import { Button, type SpinnerPlacement } from "../button/Button.tsx"
import { ButtonGroup } from "../button/ButtonGroup.tsx"
import { WithReason } from "../button/with-reason.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { useScopeAttrs } from "../core/scope.tsx"
import { Field } from "../input/Field.tsx"
import { StatusIcon, type StatusKind } from "../status/StatusIcon.tsx"
import {
  DialogAlert,
  DialogBody,
  DialogLife,
  OverlayTrigger,
  type DialogError,
} from "./dialog-parts.tsx"
import {
  useOverlay,
  type OverlayProps,
  type UseOverlayOptions,
} from "./use-overlay.ts"

export type ConfirmDialogProps = DomProps &
  OverlayProps & {
    /** 질문 */
    title: ReactNode
    children?: ReactNode
    /** 되돌릴 수 없음 같은 줄 */
    notes?: readonly ReactNode[]
    /** 헤더 그림 — null이면 없음 */
    icon?: StatusKind | null
    /** primary 버튼 색 */
    tone?: "danger" | "primary"
    /** primary 버튼 동사 */
    action: string
    pendingLabel?: string
    /** 처리 중 글 옆 스피너의 위치(primary 버튼 · 중단 버튼 — 1 Button spinnerPlacement) */
    spinnerPlacement?: SpinnerPlacement
    /** 닫는 글 */
    cancel?: string
    /** 끝나면 닫히고, 던지면 열린 채 */
    onConfirm: (signal: AbortSignal) => void | Promise<unknown>
    /** 쓰는 쪽이 정하면 안의 상태를 쓰지 않는다 — 처리 중이 끝나면(error가 없으면) 닫힌다 */
    isPending?: boolean
    /** 처리 중의 진행 글. 나중에 생기는 글이면 null로 자리를 비워 둔다 */
    busyNote?: ReactNode
    /** 있으면 처리 중에 닫는 버튼이 「중단」 */
    onAbort?: () => void
    abortLabel?: string
    /** 거절 이유 */
    error?: DialogError | null
    /** 확인 잠금 — 확인 버튼 누름 · Enter 모두 onConfirm을 부르지 않음. 닫기(취소)는 그대로 */
    isConfirmDisabled?: boolean
    /** 잠근 이유 — 확인 버튼 아래 보이는 글. isConfirmDisabled와 함께일 때만 — 버튼은 흐린 채 포커스를 받고 이유와 함께 읽힘(없으면 비활성) */
    disabledReason?: string
    /** 이름을 쳐야 하는 삭제 — 다르면 누를 때 오류로 알린다 */
    confirmText?: string
    /** 연 버튼이 사라졌을 때 포커스가 갈 위치(없으면 본문) */
    returnFocus?: RefObject<HTMLElement | null>
  }

/** 안쪽 — 폼 다이얼로그의 이탈 확인 · 61이 포커스 위치를 정한다 */
export type ConfirmInnerProps = ConfirmDialogProps &
  Pick<UseOverlayOptions, "opener" | "isRefocusOff">

const isDev = process.env.NODE_ENV !== "production"
const INVALID = '[data-invalid="true"][data-slot], [data-invalid=""][data-slot]'

/** 던진 뒤 — 필드의 오류면 첫 필드로, 아니면 이유를 보인다(앱이 error를 주지 않았으면 기본 글 — 05 50-2) */
export function useFailure(
  content: RefObject<HTMLElement | null>,
  error: DialogError | null | undefined,
  isWorking: boolean
) {
  const copy = useCopy()
  const [phase, setPhase] = useState<"look" | "field" | "unknown" | null>(null)
  const look = useEffectEvent(() => {
    if (error) return setPhase(null)
    const isField = Boolean(content.current?.querySelector(INVALID))
    setPhase(isField ? "field" : "unknown")
    if (isField) focusFirstError(content.current)
    else if (isDev)
      console.warn(
        "kriedombu-ui: 다이얼로그의 일이 실패했는데 error가 없습니다. 거절 이유를 error로 주십시오."
      )
  })
  // 앱이 던지기 전에 적은 필드의 오류가 그려진 다음에 본다
  useEffect(() => {
    if (phase !== "look") return
    const t = setTimeout(() => look(), 0)
    return () => clearTimeout(t)
  }, [phase])
  return {
    start: () => setPhase(null),
    fail: () => setPhase("look"),
    shown: isWorking
      ? null
      : (error ??
        (phase === "unknown"
          ? { title: copy.command.failed, detail: copy.command.failedBody }
          : null)),
  }
}

/** 쓰는 쪽이 정하는 처리 중 — 끝날 때까지 기다린다 */
export function usePendingEnd(isPending: boolean | undefined) {
  const waiting = useRef<(() => void) | null>(null)
  const latest = useRef(isPending)
  useEffect(() => {
    latest.current = isPending
    if (isPending || !waiting.current) return
    const done = waiting.current
    waiting.current = null
    done()
  }, [isPending])
  return () =>
    new Promise<void>((done) => {
      // 호출한 일이 처리 중을 켠 그림이 나온 다음에 본다
      setTimeout(() => {
        if (latest.current) waiting.current = done
        else done()
      }, 50)
    })
}

export const isThenable = (r: unknown): r is PromiseLike<unknown> =>
  typeof (r as { then?: unknown } | null | undefined)?.then === "function"

const norm = (s: string) => s.trim().normalize("NFC")

function Content({
  title,
  children,
  notes,
  icon = "danger",
  tone = "danger",
  action,
  pendingLabel,
  spinnerPlacement,
  cancel,
  onConfirm,
  isPending,
  busyNote,
  onAbort,
  abortLabel,
  error,
  isConfirmDisabled = false,
  disabledReason,
  confirmText,
  bodyId,
  hasText,
  isWorking,
  setBusy,
  onDone,
  onCancel,
}: ConfirmDialogProps & {
  bodyId: string
  hasText: boolean
  isWorking: boolean
  setBusy: (v: boolean) => void
  onDone: () => void
  onCancel: () => void
}) {
  const copy = useCopy()
  const content = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const controller = useRef<AbortController | null>(null)
  const running = useRef(false)
  const latestError = useRef(error)
  useEffect(() => {
    latestError.current = error
  }, [error])
  const [isAborting, setAborting] = useState(false)
  const [typed, setTyped] = useState("")
  const [mismatch, setMismatch] = useState(false)
  const failure = useFailure(content, error, isWorking)
  const pendingEnd = usePendingEnd(isPending)

  const run = async () => {
    if (running.current || isWorking || isConfirmDisabled) return
    if (confirmText !== undefined && norm(typed) !== norm(confirmText)) {
      setMismatch(true)
      input.current?.focus()
      return
    }
    running.current = true
    failure.start()
    setAborting(false)
    setBusy(true)
    const ac = new AbortController()
    controller.current = ac
    let isOk = false
    try {
      const r = onConfirm(ac.signal)
      if (isThenable(r)) {
        await r
        isOk = true
      } else if (isPending !== undefined) {
        await pendingEnd()
        isOk = !latestError.current
      } else isOk = true
    } catch {
      // 열린 채 둔다 — 이유는 error로 보인다. 콘솔에 남기지 않는다
    }
    running.current = false
    controller.current = null
    setBusy(false)
    setAborting(false)
    // 중단했으면 어떻게 끝났든 닫는다(05 50-3)
    if (isOk || ac.signal.aborted) onDone()
    else failure.fail()
  }
  const abort = () => {
    if (isAborting) return
    setAborting(true)
    controller.current?.abort()
    onAbort?.()
  }

  const close = cancel ?? copy.confirm.close
  const stop = abortLabel ?? copy.confirm.abort
  const typeLabel =
    confirmText !== undefined ? copy.confirm.typeLabel(confirmText) : undefined
  // 잠근 이유가 있으면 57 FormDialog 저장 · 페이지 템플릿 주요 액션과 같은 패턴 — 흐린 채 포커스를 받고 이유와 함께 읽힘. 이유가 없으면 비활성
  const reason =
    isConfirmDisabled && disabledReason ? disabledReason : undefined
  const buttons = (reasonId?: string) => (
    <ButtonGroup>
      <Button
        variant="outline"
        data-slot="confirm-cancel"
        labels={onAbort ? [close, stop] : undefined}
        isDisabled={isWorking && !onAbort}
        isPending={isAborting && isWorking}
        pendingLabel={copy.confirm.aborting}
        showPendingLabel={Boolean(onAbort)}
        spinnerPlacement={spinnerPlacement}
        onPress={isWorking ? abort : onCancel}
      >
        {isWorking && onAbort ? stop : close}
      </Button>
      <Button
        variant={tone === "danger" ? "danger" : "primary"}
        data-slot="confirm-action"
        isPending={isWorking}
        {...(reasonId
          ? {
              "aria-disabled": "true",
              "aria-describedby": reasonId,
              "data-blocked": "",
            }
          : { isDisabled: isConfirmDisabled && !isWorking })}
        pendingLabel={pendingLabel ?? copy.confirm.pending}
        showPendingLabel
        spinnerPlacement={spinnerPlacement}
        onPress={() => void run()}
      >
        {action}
      </Button>
    </ButtonGroup>
  )
  return (
    <>
      <AlertDialog.Header className="kui-dialog-header">
        {icon && (
          <span className="kui-dialog-icon" data-kind={icon}>
            {/* 위험도 느낌표 — ×는 닫기와 겹친다(복원-D) */}
            <StatusIcon kind={icon === "danger" ? "warning" : icon} size={20} />
          </span>
        )}
        <AlertDialog.Heading className="kui-dialog-title">
          {title}
        </AlertDialog.Heading>
      </AlertDialog.Header>
      <DialogBody className="kui-dialog-body" bodyRef={content}>
        <div id={bodyId} className="kui-dialog-text">
          {!hasText && (
            <span className="kui-sr-only">{copy.confirm.describe(action)}</span>
          )}
          {children}
          {notes && notes.length > 0 && (
            <ul className="kui-dialog-notes">
              {notes.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
          )}
        </div>
        {confirmText !== undefined && (
          // 필드에서 Enter는 확인(05 50-4) — 다이얼로그에는 폼이 없다
          <div
            className="kui-dialog-type"
            onKeyDown={(e) => {
              if (e.key !== "Enter" || e.nativeEvent.isComposing) return
              e.preventDefault()
              void run()
            }}
          >
            <Field
              data-slot="confirm-type"
              label={typeLabel}
              value={typed}
              onChange={(v) => {
                setTyped(v)
                setMismatch(false)
              }}
              errorMessage={mismatch ? copy.confirm.typeMismatch : undefined}
              isPending={isWorking}
              autoComplete="off"
              inputRef={input}
            />
          </div>
        )}
        {/* 늘 있는 라이브 리전 — 빈 때도 한 줄을 비워 두어 밀리지 않는다 */}
        <p
          role="status"
          className="kui-dialog-busy"
          data-empty={busyNote === undefined ? "" : undefined}
        >
          {isWorking ? busyNote : null}
        </p>
        <DialogAlert error={failure.shown} />
      </DialogBody>
      <AlertDialog.Footer className="kui-dialog-footer">
        {reason ? (
          <WithReason
            slot="confirm-action-reason"
            reason={reason}
            render={buttons}
          />
        ) : (
          buttons()
        )}
      </AlertDialog.Footer>
    </>
  )
}

export function ConfirmInner({
  trigger,
  isOpen,
  defaultOpen,
  onOpenChange,
  returnFocus,
  opener,
  isRefocusOff,
  ...props
}: ConfirmInnerProps) {
  const scope = useScopeAttrs()
  const bodyId = useId()
  const [busy, setBusy] = useState(false)
  const isWorking = props.isPending ?? busy
  const overlay = useOverlay({
    trigger,
    isOpen,
    defaultOpen,
    onOpenChange,
    returnFocus,
    isLocked: isWorking,
    opener,
    isRefocusOff,
  })
  const hasText = Boolean(props.children || props.notes?.length)
  return (
    <OverlayTrigger
      trigger={trigger}
      anchor={overlay.anchor}
      isOpen={overlay.open}
      onOpenChange={overlay.request}
    >
      <AlertDialog.Backdrop
        {...scope}
        {...(!trigger && {
          isOpen: overlay.open,
          onOpenChange: overlay.request,
        })}
        isDismissable={false}
        isKeyboardDismissDisabled
        className="kui-backdrop"
      >
        <AlertDialog.Container
          placement="center"
          className="kui-dialog-container"
        >
          <AlertDialog.Dialog
            {...domProps(props, "confirm-dialog")}
            // alertdialog는 설명이 있어야 한다(APG) — 본문이 없으면 숨은 한 줄(Content)
            aria-describedby={bodyId}
            className="kui-dialog"
          >
            <DialogLife onElement={overlay.setDialog} />
            <Content
              {...props}
              bodyId={bodyId}
              hasText={hasText}
              isWorking={isWorking}
              setBusy={setBusy}
              onDone={overlay.close}
              onCancel={() => overlay.request(false)}
            />
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </OverlayTrigger>
  )
}

/** 확인 다이얼로그 — 되돌릴 수 없거나 크게 바꾸는 일을 하기 전에 묻는다 */
export function ConfirmDialog(props: ConfirmDialogProps) {
  return <ConfirmInner {...props} />
}
