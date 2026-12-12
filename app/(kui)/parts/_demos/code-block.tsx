"use client"

import { CodeBlock } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"

const TSX = `import { Button } from "kriedombu-ui"

<Button onPress={save}>저장</Button>`
const CSS = `@import "kriedombu-ui/styles.css";
@import "kriedombu-ui/theme/darren-web.css";`
const BASH = `npx kriedombu-ui theme --seed "#2d76c5" > theme.css`

export default function CodeBlockDemo() {
  return (
    <>
      <Section id="basic" title="언어 · 복사">
        <CodeBlock lang="tsx" data-testid="tsx">
          {TSX}
        </CodeBlock>
      </Section>
      <Section id="langs" title="여러 언어">
        <CodeBlock lang="css" data-testid="css">
          {CSS}
        </CodeBlock>
        <CodeBlock lang="bash" data-testid="bash">
          {BASH}
        </CodeBlock>
      </Section>
      <Section id="named" title="복사 버튼 이름(앱의 글)">
        <CodeBlock
          lang="yaml"
          copyLabel="pnpm-workspace.yaml 복사"
          data-testid="named"
        >
          {`overrides:\n  "@adobe/react-spectrum": "3.47.5"`}
        </CodeBlock>
      </Section>
      <Section id="long" title="긴 줄 — 영역 안에서 끊음">
        <CodeBlock lang="text" data-testid="long">
          {`${EN60}${EN60}\n${KO60}`}
        </CodeBlock>
      </Section>
    </>
  )
}
