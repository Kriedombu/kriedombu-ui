"use client"
import { CodeBlock } from "kriedombu-ui"

// 화면에 그리는 것이 없는 동작 — 두는 곳과 하는 일을 코드로 보인다
const CODE = `// app/(site)/layout.tsx — 한 번
// 뒤로 · 앞으로 돌아온 화면을 새로 받음
<>
  <BackForwardRefresh />
  {children}
</>`

export default function Preview() {
  return <CodeBlock lang="tsx">{CODE}</CodeBlock>
}
