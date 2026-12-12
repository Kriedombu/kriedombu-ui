// 데모 앱의 로고 그림 — 강조색 고리 24(테두리 5). 대런 어드민 components/shell/side-panel.tsx 로고 영역과 같은 형태(W2 판정 4 · 7)
// 장식이라 읽지 않는다(이름은 옆 글이 읽힌다). 로고는 앱의 것 — 패키지는 슬롯만 준다(81 logo · 80 헤더 슬롯)
export function LogoRing() {
  return (
    <span
      aria-hidden="true"
      data-slot="demo-logo"
      className="inline-block size-6 shrink-0 rounded-full border-[5px] border-(--accent)"
    />
  )
}
