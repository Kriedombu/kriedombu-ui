/** 크리돔부 로고 — 청록 바탕에 기운 흰 막대 둘. 헤더 · 푸터의 이름 앞(이름이 옆에 있어 그림은 읽지 않는다) */
export function KriedombuLogo({ size = 24 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      <rect width="32" height="32" rx="6" fill="#0a7376" />
      <path
        d="M10.7 10.5H16L14.1 21.5H8.8ZM17.9 10.5H23.2L21.3 21.5H16Z"
        fill="#fff"
      />
    </svg>
  )
}
