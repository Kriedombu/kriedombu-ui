"use client"
import { CodeBlock } from "kriedombu-ui"

// 화면에 그리는 것이 없는 동작 — 부르는 곳과 하는 일을 코드로 보인다
const CODE = `// 다이얼로그가 닫힌 뒤 연 버튼으로
refocusAfterOverlay(opener.current)

// 메뉴가 다 닫힌 뒤 다이얼로그를 엶
afterMenusClose(() => setOpen(true))`

export default function Preview() {
  return <CodeBlock lang="tsx">{CODE}</CodeBlock>
}
