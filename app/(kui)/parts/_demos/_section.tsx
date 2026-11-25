/** 견본 한 절 — id는 시험이 찾는 자리(data-demo) */
export function Section({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section data-demo={id} className="demo-section" aria-label={title}>
      <h2>{title}</h2>
      {children}
    </section>
  )
}
/** 길이 시험의 글 — 한글 60자 · 영문 한 낱말 60자 */
export const KO60 =
  "온누리농산물영농조합법인경기남부지점온라인구매담당자전용이중골택배박스대형묶음상품이름이아주길게이어지는경우를시험하는글자"
export const EN60 =
  "Pneumonoultramicroscopicsilicovolcanoconiosisabcdefghijklmno"
