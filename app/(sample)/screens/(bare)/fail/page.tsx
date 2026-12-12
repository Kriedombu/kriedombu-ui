// 오류 화면 시험(결정 198 ④ E3 · E4) — 누르면 그리다 던지는 견본 화면. 뿌리 구획 error.tsx(app/error.tsx)와
// 뿌리 레이아웃까지 던질 때의 global-error.tsx(app/global-error.tsx)를 재는 자리. 열 때는 던지지 않는다(공통 검사 · 배치 · 접근성은 이 그림을 잰다)
import type { Metadata } from "next"

import { screenCopy } from "@/lib/screens/screen-copy"

import { FailDemo } from "./fail-demo"

export const metadata: Metadata = { title: screenCopy.fail.title }

export default function FailPage() {
  return <FailDemo />
}
