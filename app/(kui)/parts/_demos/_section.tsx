/** 데모 한 섹션 — id는 테스트가 찾는 위치(data-demo) */
export function Section({
  id,
  title,
  note,
  children,
}: {
  id: string
  title: string
  /** 섹션 제목 아래 한 줄 — 이 섹션이 무엇을 보이는지(흉내 낸 앱의 일 등) */
  note?: string
  children: React.ReactNode
}) {
  return (
    <section data-demo={id} className="demo-section" aria-label={title}>
      <h2>{title}</h2>
      {note && <p className="demo-note">{note}</p>}
      {children}
    </section>
  )
}
/** 길이 테스트의 글 — 한글 60자 · 영문 한 낱말 60자 */
export const KO60 =
  "온누리농산물영농조합법인경기남부지점온라인구매담당자전용이중골택배박스대형묶음상품이름이아주길게이어지는경우를테스트하는글자"
export const EN60 =
  "Pneumonoultramicroscopicsilicovolcanoconiosisabcdefghijklmno"
