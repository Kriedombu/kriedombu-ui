/** 다이얼로그 데모의 필드 — 다이얼로그는 어떤 필드든 받는다는 것을 HTML 필드(같은 표시 data-slot · data-invalid)으로 본다. 13 Field와 함께인 것은 56의 이름 필드 */
export function DemoField({
  label,
  error,
  multiline = false,
  onChange,
  ...rest
}: {
  label: string
  error?: string
  multiline?: boolean
  name: string
  value?: string
  defaultValue?: string
  onChange?: (v: string) => void
}) {
  const id = `f-${rest.name}`
  const shared = {
    ...rest,
    id,
    "data-testid": rest.name,
    className: "border px-2 py-1 w-full",
    style: { minHeight: 32 },
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-e` : undefined,
    onChange:
      onChange &&
      ((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        onChange(e.target.value)),
  }
  return (
    <div
      data-slot="demo-field"
      data-invalid={error ? "true" : undefined}
      className="demo-col"
      style={{ gap: 4 }}
    >
      <label htmlFor={id}>{label}</label>
      {multiline ? <textarea rows={3} {...shared} /> : <input {...shared} />}
      {error && <span id={`${id}-e`}>{error}</span>}
    </div>
  )
}
