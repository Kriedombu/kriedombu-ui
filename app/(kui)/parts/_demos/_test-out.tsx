import type { ComponentProps } from "react"

/**
 * 테스트용 값 칸 — 컴포넌트 테스트가 data-testid로 읽는 위치(누른 수 · 보낸 값 …). 제거하지 않고 스크린 리더에서만 숨긴다:
 * NVDA는 「0」(2차 기록 201줄) · VoiceOver는 「0 output이(가) 비어 있음」(248번)을 읽었다. output의 암묵 역할 status(라이브 리전)도 같이 조용해진다.
 * 데모의 네이티브 <output>은 린트가 막는다(eslint.config.mjs 「테스트용 값 칸」)
 */
export function TestOut(props: ComponentProps<"output">) {
  return <output aria-hidden="true" {...props} />
}
