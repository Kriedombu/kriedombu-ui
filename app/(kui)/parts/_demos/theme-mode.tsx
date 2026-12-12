"use client"

import { useEffect, useState } from "react"
import { Button, createThemeScript, useTheme } from "kriedombu-ui"
import { THEME_CONFIG } from "@/lib/theme-config"

import { Section } from "./_section"
import { TestOut } from "./_test-out"

const MODES = [
  ["system", "시스템 설정"],
  ["light", "라이트"],
  ["dark", "다크"],
] as const

/** 같은 탭의 버튼 그룹 — 둘을 두어 한쪽에서 바꾸면 다른 쪽도 따라오는지 본다 */
function Modes({ id }: { id: string }) {
  const { mode, theme, setMode } = useTheme()
  return (
    <div className="demo-row" data-testid={id}>
      {MODES.map(([m, label]) => (
        <Button
          key={m}
          size="sm"
          variant={mode === m ? "primary" : "outline"}
          aria-pressed={mode === m}
          data-testid={`${id}-${m}`}
          onPress={() => setMode(m)}
        >
          {label}
        </Button>
      ))}
      <TestOut data-testid={`${id}-mode`}>{mode}</TestOut>
      <TestOut data-testid={`${id}-theme`}>{theme}</TestOut>
    </div>
  )
}

/** 머리 스크립트 글의 해시 — CSP에 넣을 값. 열쇠가 다르면 글도 해시도 다르다 */
async function sha256(text: string) {
  const d = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text)
  )
  return `sha256-${btoa(String.fromCharCode(...new Uint8Array(d)))}`
}
function Hashes() {
  const [h, setH] = useState(["", ""])
  useEffect(() => {
    void Promise.all([
      sha256(createThemeScript(THEME_CONFIG)),
      sha256(createThemeScript({ ...THEME_CONFIG, storageKey: "admin-theme" })),
    ]).then(setH)
  }, [])
  return (
    <dl className="demo-col" style={{ gap: 4 }}>
      <dt>이 앱의 열쇠({THEME_CONFIG.storageKey})</dt>
      <dd data-testid="hash" style={{ margin: 0, overflowWrap: "anywhere" }}>
        {h[0]}
      </dd>
      <dt>어드민 열쇠(admin-theme)</dt>
      <dd
        data-testid="hash-admin"
        style={{ margin: 0, overflowWrap: "anywhere" }}
      >
        {h[1]}
      </dd>
    </dl>
  )
}

export default function ThemeModeDemo() {
  return (
    <>
      <Section id="modes" title="모드 — 시스템 설정 · 라이트 · 다크">
        <Modes id="a" />
        <Modes id="b" />
        <p data-testid="probe">모드를 바꿔도 이 글의 자리는 그대로입니다.</p>
      </Section>
      <Section id="script" title="첫 렌더 스크립트의 해시(CSP)">
        <Hashes />
      </Section>
    </>
  )
}
