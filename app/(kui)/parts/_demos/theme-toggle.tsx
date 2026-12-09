"use client"

import { useState } from "react"
import { Scope, ThemeMenu, ThemeToggle } from "kriedombu-ui"

import { Section } from "./_section"
import { TestOut } from "./_test-out"

export default function ThemeToggleDemo() {
  const [mode, setMode] = useState<"system" | "light" | "dark">("light")
  const [asked, setAsked] = useState<string[]>([])
  return (
    <>
      <Section id="toggle" title="글 · 아이콘만 · 한 줄">
        <div className="demo-row">
          <ThemeToggle data-testid="text" />
          <ThemeToggle variant="icon" data-testid="icon" />
        </div>
        <div style={{ maxWidth: 288 }}>
          <ThemeToggle variant="row" data-testid="row" />
        </div>
      </Section>
      <Section id="menu" title="메뉴">
        <div className="demo-row">
          <ThemeMenu data-testid="menu" />
          <ThemeMenu variant="outline" data-testid="menu-outline" />
          <ThemeMenu modes={["light", "dark"]} data-testid="menu-two" />
        </div>
      </Section>
      <Section id="control" title="조절됨">
        <div className="demo-row">
          <ThemeToggle
            mode={mode === "system" ? "light" : mode}
            onModeChange={setMode}
            data-testid="controlled"
          />
          <ThemeToggle
            mode="light"
            onModeChange={(m) => setAsked((l) => [...l, m])}
            data-testid="stuck"
          />
          <TestOut data-testid="asked">{asked.join(",")}</TestOut>
          <ThemeMenu
            mode={mode}
            onModeChange={setMode}
            data-testid="menu-controlled"
          />
          <TestOut data-testid="mode">{mode}</TestOut>
        </div>
      </Section>
      <Section id="scope" title="roomy 스코프">
        <Scope density="roomy">
          <ThemeMenu data-testid="menu-roomy" />
        </Scope>
      </Section>
      <Section id="edge" title="오른쪽 끝">
        <div className="demo-row" style={{ justifyContent: "flex-end" }}>
          <ThemeMenu data-testid="menu-edge" />
        </div>
      </Section>
    </>
  )
}
