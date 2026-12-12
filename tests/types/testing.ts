// 렌더 검사 도우미(kriedombu-ui/testing)에 Playwright의 Page · Frame을 그대로 전달한다 — 형이 어긋나면 tsc가 실패한다(돌리지 않는 파일).
// 2026-12-03: EvaluatePage를 화살표 형식으로 적어 Page를 전달하면 TS2345였다(메서드 형식으로 고침 — components/testing/index.ts)
import type { Frame, Page } from "playwright"

import { checkRender, type RenderReport } from "kriedombu-ui/testing"

export const onPage = (page: Page): Promise<RenderReport> => checkRender(page)
export const onFrame = (frame: Frame): Promise<RenderReport> =>
  checkRender(frame, { maxPrimary: 1, font: false })
// @ts-expect-error evaluate가 없는 것은 받지 않음
export const notPage = () => checkRender({})
