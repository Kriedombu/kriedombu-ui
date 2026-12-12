// Banner block 데이터(결정 161 누락 기능 G6)의 형 — 막혀야 하는 쓰임이 막히지 않으면 @ts-expect-error가 남아 tsc가 실패한다(돌리지 않는 파일)
// 액션과 패널 전체 링크(href)는 함께 못 씀(HTML a 내용 모형 — 패널 전체가 <a>면 안에 버튼을 둘 수 없음) · 액션은 둘까지 · eyebrow는 글 · block 데이터는 strip에 없음
import { Banner, type BannerAction } from "kriedombu-ui"

const a: BannerAction = { label: "기획전 보기", href: "/sale" }
const b: BannerAction = { label: "쿠폰 받기", href: "/coupon" }

export const cases = [
  // 통과해야 하는 쓰임 — 액션 하나 · 둘 · 패널 전체 링크 · 그림(장식 · 뜻 있음)
  <Banner key="ok1" title="t" actions={[a]} />,
  <Banner key="ok2" title="t" eyebrow="겨울 기획전" actions={[a, b]} />,
  <Banner key="ok3" title="t" href="/sale" media={{ alt: "", seed: "s" }} />,
  <Banner
    key="ok4"
    title="t"
    actions={[a]}
    media={{ src: "/a.jpg", alt: "겨울 신상품" }}
  />,

  // @ts-expect-error 액션과 패널 전체 링크는 함께 못 씀
  <Banner key="1" title="t" href="/sale" actions={[a]} />,
  // @ts-expect-error 액션은 둘까지
  <Banner key="2" title="t" actions={[a, b, a]} />,
  // @ts-expect-error 액션은 하나 이상(빈 줄은 받지 않음 — 없으면 actions를 빼고 바탕은 --action)
  <Banner key="3" title="t" actions={[]} />,
  // @ts-expect-error eyebrow는 글(태그 · 노드를 받지 않음 — G6-3)
  <Banner key="4" title="t" eyebrow={<span>신규</span>} actions={[a]} />,
  // @ts-expect-error 그림은 데이터(Photo 노드를 받지 않음 — 패널 기하는 컴포넌트)
  <Banner key="5" title="t" media={<span />} />,
  // @ts-expect-error 그림 alt는 꼭 — 장식이면 빈 글
  <Banner key="6" title="t" media={{ seed: "s" }} />,
  // @ts-expect-error block 데이터는 strip에 없음
  <Banner key="7" variant="strip" aria-label="안내" text="t" actions={[a]} />,
  // @ts-expect-error 액션은 버튼 데이터 — 요소를 받지 않음
  <Banner key="8" title="t" actions={[<button key="x" />]} />,
]
