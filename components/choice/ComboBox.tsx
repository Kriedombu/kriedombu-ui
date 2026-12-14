"use client"

// 검색 선택(명세 32) — 원본 대런 어드민 form-fields.tsx SearchSelectInput(동작 여섯 그대로). 누르면 비고 모든 보기, 안 치고 닫으면 고른 이름
import { ComboBox as HeroComboBox, Input, ListBox } from "@heroui/react"
import { Check, X } from "lucide-react"
import {
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react"
import { ComboBoxStateContext } from "react-aria-components"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps } from "../core/dom-props.ts"
import { useScopeAttrs } from "../core/scope.tsx"
import { assertField, FieldLabel, FieldNote } from "../input/field-parts.tsx"
import { EmptyValue } from "../text/Num.tsx"
import { splitField, type ChoiceFieldProps } from "./choice-field.ts"
import { useControlled } from "./use-controlled.ts"
import { useRenderState } from "../core/render-state.ts"

export type ComboBoxOption = {
  value: string
  label: string
  /** 두 번째 줄 — 숫자 3자리 이상이면 여기서도 찾는다(사업자번호) */
  help?: string
}

export type ComboBoxProps = ChoiceFieldProps & {
  options: readonly ComboBoxOption[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  /** 해제하면 이 값(「전체」 보기가 있으면 그 값) */
  emptyValue?: string
  /** 맞는 옵션이 없을 때 패널 안 글 */
  emptyText?: string
  /** 고른 보기가 없을 때 빈 입력 칸의 안내 글 — 고른 보기가 있으면 칸을 비웠을 때 그 이름이 대신 보인다 */
  placeholder?: string
}

export function ComboBox({
  options,
  value,
  defaultValue,
  onChange,
  emptyValue = "",
  emptyText,
  placeholder,
  ...field
}: ComboBoxProps) {
  assertField(field, "ComboBox")
  const copy = useCopy()
  const scope = useScopeAttrs()
  const f = splitField(field)
  const id = useId()
  const [picked, setPicked] = useControlled(
    value,
    defaultValue ?? emptyValue,
    onChange
  )
  const option = options.find((o) => o.value === picked)
  const labelOf = (v: string) => options.find((o) => o.value === v)?.label ?? ""
  const [input, setInput] = useRenderState(option?.label ?? "")
  const [isOpen, setOpen] = useState(false)
  /** 사람이 필드를 비웠다(× · 쳐서 다 지움) — 닫힐 때 emptyValue로 */
  const [cleared, setCleared] = useState(false)
  const [seen, setSeen] = useState(picked)
  // 닫히며 글을 되돌리면 react-aria가 친 글로 보고 다시 연다(Esc · 맞는 옵션 없는 Enter) — 그 한 번만 열지 않게
  const [quiet, setQuiet] = useState(false)
  useEffect(() => {
    if (!quiet) return
    // react-aria의 효과(자식)가 먼저 돈 뒤 바로 푼다 — 프레임을 기다리면 곧장 다시 들어온 포커스에 안 열린다
    let live = true
    queueMicrotask(() => live && setQuiet(false))
    return () => {
      live = false
    }
  }, [quiet])
  const inputRef = useRef<HTMLInputElement>(null)
  // × 뒤 필드에 포커스 — 패널을 열지 않는 차례(quiet)가 그려진 뒤에 준다. press 안에서 바로 주면 비운 글(입력 바뀜)로 패널이 열리고
  // 값이 바뀌어 react-stately가 곧 닫아 목록이 네 템플릿 번쩍이고(그 사이 패널이 필드 옆 엉뚱한 위치) 페이지가 밀렸다
  const refocus = useRef(false)
  useLayoutEffect(() => {
    if (!refocus.current) return
    refocus.current = false
    inputRef.current?.focus()
  })
  // 하이드레이션 전에 친 글(05 20-5) — 필드에 머물러 있으면 그 글을 받아 거르고, react-aria가 놓친 포커스를 다시 주어 패널을 연다.
  // 이미 떠났으면 닫힌 것과 같다 — 비웠으면 emptyValue(④), 아니면 고른 이름(③). 값을 고르지 않았으므로 onChange는 ④에서만
  // 누르면 모든 보기(UC-32-01) — 포커스만으로는 열지 않는다(열린 동안 react-aria가 필드 · 패널 밖을 aria-hidden으로 숨겨
  // VoiceOver 커서가 필드에 닿기만 해도 패널 안에 갇혔다 — HeroUI 기본 menuTrigger "focus" · react-spectrum #4937)
  const openAll = useRef<(() => void) | null>(null)
  const took = useRef(false)
  useLayoutEffect(() => {
    if (took.current) return
    took.current = true
    const el = inputRef.current
    if (!el || f.isLocked || f.isDisabled || el.value === input) return
    const dom = el.value
    if (document.activeElement === el) {
      el.blur()
      el.focus({ preventScroll: true })
      setInput(dom)
      setCleared(!dom.trim())
    } else if (!dom.trim() && picked !== emptyValue) {
      setInput(labelOf(emptyValue))
      setPicked(emptyValue)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // 바깥 값이 바뀌면 입력 글도 그 이름으로 — 패널이 열린 동안은 그대로
  if (seen !== picked) {
    setSeen(picked)
    if (!isOpen) setInput(option?.label ?? "")
  }
  if (process.env.NODE_ENV !== "production" && picked !== emptyValue && !option)
    console.warn(`ComboBox: 값 「${picked}」이 보기에 없습니다`)

  const term = input.trim().toLowerCase()
  const digits = term.replace(/[^0-9]/g, "")
  const shown =
    !term || term === option?.label.toLowerCase()
      ? options
      : options.filter(
          (o) =>
            o.label.toLowerCase().includes(term) ||
            (digits.length >= 3 &&
              (o.help ?? "").replace(/[^0-9]/g, "").includes(digits))
        )
  const name =
    typeof f.label === "string"
      ? f.label
      : String((f.rest as Record<string, unknown>)["aria-label"] ?? "")
  const canClear = picked !== emptyValue && !f.isLocked && !f.isDisabled

  // 읽기 전용 — 입력 칸 대신 라벨 + 값 텍스트. readonly 콤보 입력은 NVDA가 「편집 가능」으로 읽는다(Chromium이 readonly
  // 입력도 편집 가능으로 전달하고 NVDA는 콤보상자의 읽기 전용을 버림 — aria-readonly도 효과 없음). 폼 값은 숨은 입력
  if (f.isReadOnly) {
    const { "aria-label": aria, ...rest } = f.rest as Record<string, unknown>
    // 오류도 이름에 — 입력 칸이 없어 aria-invalid를 걸 곳이 없다(고르기와 같은 패턴 · NVDA 「입력 오류」 빠짐)
    const said = [copy.select.readOnly, f.isInvalid && copy.select.invalid]
      .filter(Boolean)
      .join(" ")
    return (
      <div
        {...domProps(rest, "combo-box")}
        {...f.state}
        className="kui-combo-box"
      >
        {f.label ? (
          <FieldLabel {...f.labelProps} said={said} />
        ) : (
          <span className="kui-sr-only">{`${String(aria ?? "")} ${said}`}</span>
        )}
        <p className="kui-combo-value">
          {option ? option.label : <EmptyValue />}
        </p>
        {f.name && (
          <input type="hidden" name={f.name} form={f.form} value={picked} />
        )}
        <FieldNote {...f.noteProps} id={`${id}note`} inset={false} />
      </div>
    )
  }

  return (
    <HeroComboBox
      {...domProps(f.rest, "combo-box")}
      {...f.state}
      className="kui-combo-box"
      items={shown as ComboBoxOption[]}
      selectedKey={picked || null}
      inputValue={input}
      onInputChange={(v) => {
        if (!f.isLocked) setInput(v)
      }}
      onSelectionChange={(k) => {
        if (k == null) return
        // 비운 채 닫힐 때 react-aria가 옛 값을 다시 고르는 것은 받지 않는다
        if (cleared && String(k) === picked && picked !== emptyValue) return
        setCleared(false)
        setInput(labelOf(String(k)))
        setPicked(String(k))
      }}
      onOpenChange={(o) => {
        setOpen(o)
        if (o) return
        setQuiet(true)
        // 닫힐 때 — 사람이 비웠으면 emptyValue, 아니면 지금 고른 이름으로 되돌린다
        if (cleared && !input.trim()) {
          setInput(labelOf(emptyValue))
          setPicked(emptyValue)
        } else setInput(option?.label ?? "")
        setCleared(false)
      }}
      allowsEmptyCollection
      menuTrigger={quiet ? "manual" : "input"}
      name={f.name}
      form={f.form}
      isRequired={f.isRequired}
      isInvalid={f.isInvalid}
      isDisabled={f.isDisabled}
      isReadOnly={f.isLocked}
      validationBehavior="aria"
    >
      <FieldLabel {...f.labelProps} />
      <OpenOnPress openRef={openAll} />
      <HeroComboBox.InputGroup className="kui-combo-field">
        <Input
          ref={inputRef}
          data-focus-target=""
          className="kui-combo-input"
          placeholder={option?.label || placeholder}
          // 누르면(포인터) 필드를 비워 모든 보기를 보인다. 키보드로 들어오면 열지도 비우지도 않는다
          onPointerDown={() => {
            if (!isOpen && !f.isLocked && !f.isDisabled) setInput("")
          }}
          onClick={() => {
            if (!f.isLocked && !f.isDisabled) openAll.current?.()
          }}
          onInput={(e) => setCleared(!e.currentTarget.value.trim())}
        />
        {canClear && (
          // 맨 button — react-aria Button은 ComboBox 안에서 두 번째 열기 버튼이 된다(대런 실측)
          <button
            type="button"
            className="kui-combo-clear"
            aria-label={copy.combo.clear(name)}
            onClick={() => {
              setCleared(true)
              setInput("")
              setPicked(emptyValue)
              setQuiet(true)
              refocus.current = true
            }}
          >
            <X aria-hidden="true" size={16} />
          </button>
        )}
        <span id={`${id}open`} hidden>
          {copy.combo.open(name)}
        </span>
        <HeroComboBox.Trigger
          className="kui-combo-trigger"
          aria-label={copy.combo.open(name)}
          aria-labelledby={`${id}open`}
        />
      </HeroComboBox.InputGroup>
      <FieldNote {...f.noteProps} />
      <HeroComboBox.Popover {...scope} className="kui-list-panel">
        <ListBox
          className="kui-list"
          renderEmptyState={() => (
            <p className="kui-list-none" role="status">
              {options.length
                ? (emptyText ?? copy.combo.empty)
                : copy.select.empty}
            </p>
          )}
        >
          {(o: ComboBoxOption) => (
            <ListBox.Item
              id={o.value}
              textValue={o.label}
              className="kui-option"
            >
              <span className="kui-option-text">
                <span>{o.label}</span>
                {o.help && <span className="kui-option-help">{o.help}</span>}
              </span>
              <Check
                className="kui-option-check"
                size={16}
                aria-hidden="true"
              />
            </ListBox.Item>
          )}
        </ListBox>
      </HeroComboBox.Popover>
    </HeroComboBox>
  )
}

/** 패널 상태를 바깥 press 처리에 전달한다 — ComboBox 안에서만 react-aria 상태 컨텍스트가 있다(select-base의 SelectStateContext와 같은 길) */
function OpenOnPress({
  openRef,
}: {
  openRef: React.RefObject<(() => void) | null>
}) {
  const state = useContext(ComboBoxStateContext)
  useLayoutEffect(() => {
    openRef.current = state ? () => state.open(null, "manual") : null
  })
  return null
}
