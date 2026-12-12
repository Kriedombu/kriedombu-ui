// 폼 공통(명세 105 · 20의 0-5) — 값 읽기와 첫 오류 필드 포커스

/** 폼의 글 값 — 앞뒤 빈칸을 뗀다 */
export function fieldsOf(form: HTMLFormElement) {
  const data = new FormData(form)
  return (name: string) => {
    const v = data.get(name)
    return typeof v === "string" ? v.trim() : ""
  }
}

const FOCUSABLE =
  'input:not([type="hidden"]):not(:disabled),textarea:not(:disabled),select:not(:disabled),button:not(:disabled),[tabindex]:not([tabindex="-1"])'

/** DOM 순서로 첫 오류 필드에 포커스 — 있으면 true. 필드의 [data-focus-target]이 먼저다 */
export function focusFirstError(form: HTMLElement | null): boolean {
  const field = form?.querySelector<HTMLElement>(
    '[data-invalid="true"][data-slot], [data-invalid=""][data-slot]'
  )
  if (!field) return false
  const el =
    field.querySelector<HTMLElement>("[data-focus-target]") ??
    (field.matches("[data-focus-target]")
      ? field
      : field.querySelector<HTMLElement>(FOCUSABLE))
  el?.focus()
  return Boolean(el)
}
