// 배치(94 CardGrid · Split)의 형 — 막혀야 하는 쓰임이 막히지 않으면 @ts-expect-error가 남아 tsc가 실패한다(돌리지 않는 파일)
// 줄 카드 그리드(결정 162 G21): orientation="horizontal"은 최소 열이 하나(256)라 size를 받지 않고, 가로 variant는 그리드 비율을 따르지 않아 photoRatio를 받지 않음
// 시작 쪽 사이드 영역(결정 162 G24): asideAt은 aside만 받음(half · filter에는 사이드 영역이 없음)
import { CardGrid, Split } from "kriedombu-ui"

export const cases = [
  // 통과해야 하는 쓰임 — 세로(기본 · 크기 · 비율) · 가로 줄 카드(variant만)
  <CardGrid key="ok1" size="lg" photoRatio="4:5">
    {null}
  </CardGrid>,
  <CardGrid key="ok2" orientation="vertical" size="sm">
    {null}
  </CardGrid>,
  <CardGrid key="ok3" orientation="horizontal" cardVariant="inset">
    {null}
  </CardGrid>,

  // @ts-expect-error 줄 카드 그리드는 크기를 고르지 않음(최소 열 256 하나 — G21-2)
  <CardGrid key="1" orientation="horizontal" size="sm">
    {null}
  </CardGrid>,
  // @ts-expect-error 가로 variant는 그리드 비율을 따르지 않음(G10-6)
  <CardGrid key="2" orientation="horizontal" photoRatio="4:5">
    {null}
  </CardGrid>,

  // 시작 쪽 사이드 영역 — aside(기본 · 적음)
  <Split key="ok4" asideAt="start" asideWidth={256}>
    {null}
  </Split>,
  <Split key="ok5" layout="aside" asideAt="end">
    {null}
  </Split>,
  // @ts-expect-error 반반에는 사이드 영역 쪽이 없음
  <Split key="3" layout="half" asideAt="start">
    {null}
  </Split>,
  // @ts-expect-error 필터 영역은 늘 시작 쪽(첫째 자식) — 사이드 영역 쪽을 받지 않음
  <Split key="4" layout="filter" asideAt="start">
    {null}
  </Split>,
]
