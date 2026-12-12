// 뒤로 · 앞으로(popstate)를 듣는 순서와 상관없이 알아채기(D10 ⑥ 다시 측정 — 103-02 두 번 받음)
// React DOM은 popstate 배달 중(window.event가 popstate)에 일어난 갱신을 그 사건 안에서 곧바로 그린다(효과까지 — 기록 복원과 스크롤을 맞추려고).
// 그래서 Next 라우터의 popstate 듣기가 컴포넌트의 듣기보다 먼저 돌면 「새 주소를 그린 효과 → 컴포넌트의 popstate 듣기」 순서가 된다.
// 듣는 순서는 엔진마다 다르다 — 크로뮴은 같은 대상(window)에서 붙은 순서(capture를 주어도), 파이어폭스 · 웹킷은 capture 먼저.
// 컴포넌트가 Suspense 경계 안에서 늦게 붙으면 크로뮴에서 Next 뒤가 된다(실측 2026-12-04 · Next 16.5.0 · React 19.2.8).
// → popstate 듣기에서 표시만 세우고 경로 효과가 읽는 컴포넌트는, 효과에서 이 함수로 「지금 popstate 안인가」도 본다(두 순서를 같은 길로).
//    그 사건은 효과가 받았다고 적어 두고, 뒤에 오는 같은 사건의 듣기는 건너뛴다. check:examples-app ③이 next/navigation 곁의 popstate 듣기에 이것을 요구한다
/** 지금 배달 중인 popstate — 없으면 null */
export function popstateNow(): PopStateEvent | null {
  if (typeof window === "undefined") return null
  // window.event — 배달 중인 사건(DOM 표준 · 세 엔진). 다른 길로는 「효과가 popstate 안에서 도는가」를 알 수 없다
  const e = window.event
  return e?.type === "popstate" ? (e as PopStateEvent) : null
}
