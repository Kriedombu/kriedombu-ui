"use client"

// 검색 필드(명세 19) — 대런 웹 search-form.tsx · 어드민 toolbar.tsx. 글 · 기다림 · 조합 · 하이드레이션은 useSearchText(101)
//  - leading(2A 기본): 왼쪽 돋보기 → 글 → 삭제 / inside: (종류 — 31 Select) → 글 → 삭제 → 오른쪽 돋보기
//  - 종류를 바꾸면 기다리던 알림을 버리고 지금 글로 바로(글이 비고 걸린 검색어도 없으면 종류만 — 어드민 useSearchField)
//  - 거르는 비교와 주소는 앱(useInstantSearch · useListQuery). 자바스크립트가 없으면 GET 폼
import { SearchField as HeroSearchField } from "@heroui/react"
import { Search, X } from "lucide-react"
import { useEffect, useId, useRef, useState } from "react"

import { useSearchText } from "../behavior/use-search-text.ts"
import { useInSearch } from "./search-scope.tsx"
import { Select } from "../choice/Select.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"

export type SearchFieldProps = DomProps & {
  layout?: "leading" | "inside"
  /** 검색 영역과 필드의 접근 가능한 이름(보이지 않음) */
  label: string
  /** 걸린 검색어 */
  value?: string
  /** 앞뒤 빈칸을 뗀 검색어와 종류(종류가 없으면 "") — 없으면 폼이 그대로 나간다 */
  onSearch?: (q: string, field: string) => void
  /** 검색 종류 — inside 배치에서 필드 앞에. 첫 보기가 기본(「전체」) */
  fields?: readonly SearchKind[]
  /** 고른 종류(id) — 없으면 안에서 들고 첫 보기로 시작 */
  field?: string
  onFieldChange?: (field: string) => void
  /** 적는 대로(0.3초) — false면 Enter · 버튼으로만(삭제는 바로) */
  isInstant?: boolean
  placeholder?: string
  /** 개수 글 — aria-live 영역에 */
  resultText?: string
  showResult?: boolean
  isDisabled?: boolean
  autoFocus?: boolean
  /** 자바스크립트 없이 GET으로 갈 때 */
  name?: string
  /** 폼이 GET으로 갈 주소 — onSearch가 없을 때만 폼이 그대로 나간다(검색어는 앞뒤 빈칸을 뗌 · keep은 숨은 값으로) */
  action?: string
  keep?: Record<string, string | undefined>
}

export type SearchKind = { id: string; label: string }

/** 자바스크립트 없이 GET으로 갈 때 종류가 포함되는 이름(첫 보기면 포함하지 않음 — 대런 웹 fieldName) */
const FIELD_NAME = "field"

/** 기다림 없이 Enter · 버튼으로만 알릴 때 — setTimeout이 셀 수 있는 가장 긴 시간 */
const NEVER = 2 ** 31 - 1

export function SearchField({
  layout = "leading",
  label,
  value,
  onSearch,
  fields,
  field,
  onFieldChange,
  isInstant = true,
  placeholder,
  resultText,
  showResult = true,
  isDisabled = false,
  autoFocus,
  name = "q",
  action,
  keep,
  ...rest
}: SearchFieldProps) {
  const copy = useCopy().search
  // 바깥 검색 영역 안이면 form은 역할 · 이름 없이(이름 있는 form은 form 랜드마크) — 필드 이름은 그대로
  const inSearch = useInSearch()
  const resultId = `${useId()}-result`
  const composing = useRef(false)
  const kinds = layout === "inside" && fields?.length ? fields : undefined
  if (process.env.NODE_ENV !== "production" && fields && !kinds)
    console.warn("SearchField: 종류(fields)는 inside 배치에만 놓입니다")
  const first = kinds?.[0]?.id ?? ""
  const [own, setOwn] = useState(first)
  const kind = kinds ? (field ?? own) : ""
  // 앱에 마지막으로 알린 검색어 — 필드가 비었어도 걸린 것이 있으면 종류를 바꿀 때 알린다
  const told = useRef((value ?? "").trim())
  const {
    text,
    inputRef,
    onChange,
    onCompositionEnd,
    flush,
    changeField,
    clear,
    cancel,
  } = useSearchText({
    value,
    field: kind,
    onInstant: onSearch
      ? (q, f) => {
          told.current = q
          onSearch(q, f)
        }
      : undefined,
    debounceMs: isInstant ? undefined : NEVER,
  })
  // 밖에서 걸린 검색어가 바뀌면(칩 풀기 · 뒤로) 그것이 알린 것
  useEffect(() => {
    told.current = (value ?? "").trim()
  }, [value])
  const pickKind = (next: string) => {
    if (next === kind) return
    setOwn(next)
    onFieldChange?.(next)
    // 버튼으로만(isInstant=false)이면 종류만 — 다음 Enter · 버튼이 새 종류로 알린다
    if (!onSearch || !isInstant) return
    if (text.trim() === "" && told.current === "") cancel("")
    else changeField(next)
  }
  // 상자의 고리는 텍스트 필드에 포커스가 있을 때 하나 — 종류 · 돋보기는 제 고리(안쪽 -2)
  const [inner, setInner] = useState(false)
  const go = (
    <button
      type="submit"
      className="kui-search-go"
      aria-label={copy.submit}
      disabled={isDisabled}
    >
      <Search size={16} aria-hidden="true" />
    </button>
  )
  return (
    <form
      {...domProps(rest, "search-field")}
      data-layout={layout}
      data-disabled={isDisabled || undefined}
      role={inSearch ? undefined : "search"}
      aria-label={inSearch ? undefined : label}
      action={action}
      className="kui-field kui-search"
      onSubmit={(e) => {
        if (onSearch) {
          e.preventDefault()
          flush()
          return
        }
        const input = inputRef.current
        if (input) input.value = input.value.trim()
      }}
    >
      {Object.entries(keep ?? {}).map(([k, v]) =>
        v && !(kinds && k === FIELD_NAME) ? (
          <input key={k} type="hidden" name={k} value={v} />
        ) : null
      )}
      {kinds && kind !== first && (
        <input type="hidden" name={FIELD_NAME} value={kind} />
      )}
      <HeroSearchField
        aria-label={label}
        name={name}
        value={text}
        onChange={onChange}
        onClear={clear}
        isDisabled={isDisabled}
        autoFocus={autoFocus}
        className="kui-search-field"
      >
        <div
          className="kui-search-keys"
          onFocus={(e) => setInner(e.target !== inputRef.current)}
          onBlur={() => setInner(false)}
          // 조합 중의 Enter · Esc는 입력기의 것 — 검색을 호출하거나 비우지 않는다
          onKeyDownCapture={(e) => {
            if (e.key !== "Enter" && e.key !== "Escape") return
            if (
              !composing.current &&
              !e.nativeEvent.isComposing &&
              e.nativeEvent.keyCode !== 229
            )
              return
            e.stopPropagation()
            if (e.key === "Enter") e.preventDefault()
          }}
        >
          <HeroSearchField.Group
            className="kui-box kui-search-box"
            data-inner-focus={inner || undefined}
          >
            {layout === "leading" && go}
            {kinds && (
              <Select
                label={copy.fieldLabel}
                isLabelHidden
                width="fit"
                options={kinds.map((k) => ({ value: k.id, label: k.label }))}
                value={kind}
                onChange={(k) => pickKind(k ?? first)}
                isDisabled={isDisabled}
              />
            )}
            <HeroSearchField.Input
              ref={inputRef}
              className="kui-input-inner"
              placeholder={placeholder}
              data-focus-target=""
              onCompositionStart={() => {
                composing.current = true
              }}
              onCompositionEnd={(e) => {
                composing.current = false
                onCompositionEnd(e)
              }}
            />
            <HeroSearchField.ClearButton
              aria-label={copy.clear}
              className="kui-search-clear"
              data-empty={text === "" || undefined}
            >
              <X size={16} aria-hidden="true" />
            </HeroSearchField.ClearButton>
            {layout === "inside" && go}
          </HeroSearchField.Group>
        </div>
      </HeroSearchField>
      {/* 늘 있는 라이브 리전 — 바뀐 개수를 한 번 읽는다 */}
      <p
        id={resultId}
        aria-live="polite"
        className={showResult ? "kui-search-result" : "kui-sr-only"}
      >
        {resultText}
      </p>
    </form>
  )
}
