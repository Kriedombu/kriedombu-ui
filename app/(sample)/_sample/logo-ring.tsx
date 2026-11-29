// 견본 앱의 로고 그림 — 강조색 고리 24(테두리 5). 대런 어드민 components/shell/side-panel.tsx 로고 자리와 같은 꼴(W2 판정 4 · 7)
// 장식이라 읽지 않는다(이름은 옆 글이 읽힌다). 로고는 앱의 것 — 패키지는 자리만 준다(81 logo · 80 머리글 칸)
export function LogoRing() {
  return (
    <span
      aria-hidden="true"
      data-slot="demo-logo"
      className="inline-block size-6 shrink-0 rounded-full border-[5px] border-(--accent)"
    />
  )
}
