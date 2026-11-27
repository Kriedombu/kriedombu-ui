// 4A 안내 한 장의 완료 꼴 — 가운데 한 장: 위 작은 글(「접수번호 A-012」 --x muted tabular-nums) → 제목(h1) → 설명(--x) → 단추 줄(위 8).
// 위아래 48 · 좌우 16 · 글 최대 폭 400. 설명 글 크기 · 단추 줄 위 간격은 68 page(50:495 — 글 --b · 위 16)와 같게 둔다(70:347은 --x · 위 8 — 보고 줄). 셸 밖이면 전체 높이(--kui-screen-h − 위 띠), 셸 안이면 최소 420(대런 InlineResult)
// 오류 · 없음 · 권한은 68 ErrorState page가 같은 틀이다. 68에는 「위 작은 글」 자리가 없어 완료 꼴은 틀(앱)이 같은 값으로 짠다 — 보고 줄
import type { ReactNode } from "react"
import { ButtonGroup } from "kriedombu-ui"

export function NoticeOne({
  overline,
  title,
  description,
  actions,
  inShell = false,
  children,
}: {
  overline?: ReactNode
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  inShell?: boolean
  children?: ReactNode
}) {
  return (
    <section
      data-slot="notice-one"
      aria-labelledby="notice-title"
      className={`flex flex-col items-center justify-center px-(--kui-gut) py-[calc(var(--kui-sec)*2)] ${inShell ? "min-h-[420px]" : "min-h-[calc(var(--kui-screen-h)-var(--kui-top-h))]"}`}
    >
      <div className="flex w-full max-w-[400px] flex-col items-center gap-[8px] text-center [overflow-wrap:anywhere] break-keep [container:kui/inline-size]">
        {overline && (
          <p className="m-0 text-(length:--kui-x) leading-(--kui-x-lh) text-(--muted) tabular-nums">
            {overline}
          </p>
        )}
        <h1
          id="notice-title"
          tabIndex={-1}
          className="m-0 text-(length:--kui-s) leading-(--kui-s-lh) font-semibold"
        >
          {title}
        </h1>
        {description && (
          <p className="m-0 text-(length:--kui-b) leading-(--kui-b-lh) text-(--muted)">
            {description}
          </p>
        )}
        {children}
        {actions && (
          <div className="flex w-full justify-center pt-[16px]">
            <ButtonGroup>{actions}</ButtonGroup>
          </div>
        )}
      </div>
    </section>
  )
}
