// ResizeObserver — 컴포넌트가 ResizeObserver를 쓰는 유일한 길(린트 no-restricted-syntax · 이 파일만 예외)
// 콜백 일(측정 · 상태 · CSS 변수 · 속성 · 요소 넣고 빼기)은 다음 그림(requestAnimationFrame)에서 한 번 한다.
// ResizeObserver 콜백 안에서 배치를 바꾸면 같은 프레임의 ResizeObserver 루프에서 이미 알린 요소의 크기가 다시 바뀌어 남고, 브라우저는
// 「ResizeObserver loop completed with undelivered notifications」 오류를 낸다(MDN ResizeObserver — 콜백의 바꿈은 다음 프레임으로 ·
// 2026-12-04 리눅스 WebKit form-dialog UC-57-14 15번 중 13번). rAF는 다음 그림의 배치 · ResizeObserver 앞에 돌아 한 그림 늦을 뿐 고리가 없다.
// 한 프레임 안의 알림 여럿은 하나로(요소마다 마지막 것)

export type SizeEntries = readonly ResizeObserverEntry[]

/** targets를 감시해 크기가 바뀌면 다음 프레임에서 onResize(요소마다 마지막 알림). 돌려준 함수로 끊는다 */
export function observeSize(
  targets: Element | Iterable<Element>,
  onResize: (entries: SizeEntries) => void,
  options?: ResizeObserverOptions
): () => void {
  let frame = 0
  const latest = new Map<Element, ResizeObserverEntry>()
  const ro = new ResizeObserver((entries) => {
    for (const e of entries) latest.set(e.target, e)
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      const all = [...latest.values()]
      latest.clear()
      onResize(all)
    })
  })
  for (const t of targets instanceof Element ? [targets] : targets)
    ro.observe(t, options)
  return () => {
    cancelAnimationFrame(frame)
    frame = 0
    latest.clear()
    ro.disconnect()
  }
}
