"use client"

// 검색 칸(명세 19) — 대런 웹 search-form.tsx · 어드민 toolbar.tsx. 글 · 기다림 · 조합 · 하이드레이션은 useSearchText(101)
//  - leading(2A 기본): 왼쪽 돋보기 → 글 → 삭제 / inside: 글 → 삭제 → 오른쪽 돋보기
//  - 거르는 비교와 주소는 앱(useInstantSearch · useListQuery). 자바스크립트가 없으면 GET 폼
import { SearchField as HeroSearchField } from "@heroui/react"
import { Search, X } from "lucide-react"
import { useId, useRef } from "react"

import { useSearchText } from "../behavior/use-search-text.ts"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"

export type SearchFieldProps = DomProps & {
  layout?: "leading" | "inside"
  /** 검색 구역과 칸의 접근 이름(보이지 않음) */
  label: string
  /** 걸린 검색어 */
  value?: string
  /** 앞뒤 빈칸을 뗀 검색어 — 없으면 폼이 그대로 나간다 */
  onSearch?: (q: string) => void
  /** 적는 대로(0.3초) — false면 Enter · 단추로만(삭제는 바로) */
  isInstant?: boolean
  placeholder?: string
  /** 개수 글 — aria-live 자리에 */
  resultText?: string
  showResult?: boolean
  isDisabled?: boolean
  autoFocus?: boolean
  /** 자바스크립트 없이 GET으로 갈 때 */
  name?: string
  action?: string
  keep?: Record<string, string | undefined>
}

/** 기다림 없이 Enter · 단추로만 알릴 때 — setTimeout이 셀 수 있는 가장 긴 시간 */
const NEVER = 2 ** 31 - 1

export function SearchField({
  layout = "leading",
  label,
  value,
  onSearch,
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
  const resultId = `${useId()}-result`
  const composing = useRef(false)
  const { text, inputRef, onChange, onCompositionEnd, flush, clear } =
    useSearchText({
      value,
      onInstant: onSearch,
      debounceMs: isInstant ? undefined : NEVER,
    })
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
      {...domProps(rest)}
      data-slot="search-field"
      data-layout={layout}
      data-disabled={isDisabled || undefined}
      role="search"
      aria-label={label}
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
        v ? <input key={k} type="hidden" name={k} value={v} /> : null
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
          // 조합 중의 Enter · Esc는 입력기의 것 — 검색을 부르거나 비우지 않는다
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
          <HeroSearchField.Group className="kui-box kui-search-box">
            {layout === "leading" && go}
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
      {/* 늘 있는 자리 — 바뀐 개수를 한 번 읽는다 */}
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
