// 검색 폼 — GET 폼이라 자바스크립트 없이도 action?q=… 주소로 간다 (backlog 11 · B3 · backlog 17 · B4)
// next/form: 자바스크립트가 있으면 페이지를 새로 불러오지 않고 옮긴다(머리글 · 서랍 상태가 남는다)
// keep — 검색어와 함께 보낼 지금 주소의 다른 조건(거르기 · 정렬). 쪽 번호 · 상태 스위치는 넣지 않는다(새 검색은 첫 쪽부터)
// 검색칸은 HeroUI SearchField(지우기 단추 · Esc로 비우기). 서버 컴포넌트에서 그대로 쓴다 — onSubmit은 클라이언트에서만
import Form from "next/form"
import { Button, SearchField } from "@heroui/react"

import type { SlotClassNames } from "@/components/kit/slots"
import { cn } from "@/lib/utils"

export function SearchForm({
  action,
  name = "q",
  label = "검색",
  placeholder,
  defaultValue,
  keep,
  submitLabel = "검색",
  hideSubmit = false,
  autoFocus = false,
  onSubmit,
  className,
  classNames,
}: {
  /** 결과 화면 주소 — 같은 화면이면 그 경로 */
  action: string
  name?: string
  /** 검색 영역 · 검색칸의 접근 이름 */
  label?: string
  placeholder?: string
  defaultValue?: string
  /** 함께 보낼 조건(hidden) — 값이 없는 것은 빠진다 */
  keep?: Record<string, string | undefined>
  submitLabel?: string
  /** 단추 없이 Enter로만(머리글 넓은 칸 등) */
  hideSubmit?: boolean
  autoFocus?: boolean
  onSubmit?: React.FormEventHandler<HTMLFormElement>
  className?: string
  classNames?: SlotClassNames<"field" | "group" | "input" | "submit">
}) {
  return (
    <Form
      action={action}
      role="search"
      aria-label={label}
      onSubmit={onSubmit}
      className={cn("flex w-full items-center gap-2", className)}
    >
      {keep &&
        Object.entries(keep).map(([k, v]) =>
          v ? <input key={k} type="hidden" name={k} value={v} /> : null
        )}
      <SearchField
        // 주소의 검색어가 바뀌면(걸린 조건 풀기 등) 칸을 새로 그린다 — 남은 글자가 주소와 어긋나지 않게
        key={defaultValue ?? ""}
        name={name}
        aria-label={label}
        defaultValue={defaultValue}
        autoFocus={autoFocus}
        fullWidth
        className={cn("min-w-0 flex-1", classNames?.field)}
      >
        <SearchField.Group className={classNames?.group}>
          <SearchField.SearchIcon />
          <SearchField.Input
            placeholder={placeholder}
            className={classNames?.input}
          />
          <SearchField.ClearButton aria-label="검색어 지우기" />
        </SearchField.Group>
      </SearchField>
      {!hideSubmit && (
        <Button type="submit" className={cn("shrink-0", classNames?.submit)}>
          {submitLabel}
        </Button>
      )}
    </Form>
  )
}
