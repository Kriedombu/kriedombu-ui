"use client"
import { CodeBlock } from "kriedombu-ui"

const CODE = `import { Button } from "kriedombu-ui"

export function SaveButton() {
  return <Button>저장</Button>
}`

export default function Preview() {
  return <CodeBlock lang="tsx">{CODE}</CodeBlock>
}
