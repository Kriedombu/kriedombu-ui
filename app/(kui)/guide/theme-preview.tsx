"use client"

// ③ 테마 — 웹 · 어드민 × 라이트 · 다크를 바꿔 본다. 색 값은 적지 않고 그려진 칸에서 읽는다(getComputedStyle — 테마 CSS가 원본)
import { useLayoutEffect, useRef, useState } from "react"
import {
  Button,
  Checkbox,
  Field,
  Scope,
  SegmentedControl,
  StatusBadge,
  type ThemeMode,
} from "kriedombu-ui"

import { SrGap } from "../parts/_demos/_sr-gap"

const THEMES = [
  { value: "web", label: "웹" },
  { value: "admin", label: "어드민" },
]
const MODES = [
  { value: "light", label: "라이트" },
  { value: "dark", label: "다크" },
]

/** rgb(a) 글 → #rrggbb(투명도가 1이 아니면 그대로) */
const hex = (c: string) => {
  const m = c.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/)
  if (!m || (m[4] !== undefined && Number(m[4]) !== 1)) return c
  return `#${[m[1], m[2], m[3]].map((n) => Number(n).toString(16).padStart(2, "0")).join("")}`
}

export function ThemePreview({
  groups,
}: {
  groups: readonly { title: string; roles: readonly string[] }[]
}) {
  const [theme, setTheme] = useState("web")
  const [mode, setMode] = useState<ThemeMode>("light")
  const box = useRef<HTMLDivElement>(null)
  // 그려진 칸의 색을 읽어 옆 글에 적는다(상태로 두지 않고 글만 — 값의 원본은 테마 CSS)
  useLayoutEffect(() => {
    for (const el of box.current?.querySelectorAll<HTMLElement>(
      "[data-swatch]"
    ) ?? []) {
      const out = box.current?.querySelector<HTMLElement>(
        `[data-value="${el.dataset.swatch}"]`
      )
      if (out) out.textContent = hex(getComputedStyle(el).backgroundColor)
    }
  }, [theme, mode])
  return (
    <div className="grid gap-4" data-testid="theme-preview">
      <div className="flex flex-wrap gap-4">
        <SegmentedControl
          data-testid="guide-theme"
          label="테마"
          name="guide-theme"
          options={THEMES}
          value={theme}
          onChange={(v) => v && setTheme(v)}
        />
        <SegmentedControl
          data-testid="guide-mode"
          label="모드"
          name="guide-mode"
          options={MODES}
          value={mode}
          onChange={(v) => v && setMode(v as ThemeMode)}
        />
      </div>
      <Scope theme={theme} mode={mode}>
        <div
          ref={box}
          data-testid="theme-box"
          data-theme-name={theme}
          data-mode={mode}
          className="grid gap-4 rounded-[var(--kui-card-r)] border border-[var(--border)] bg-[var(--background)] p-4 text-[var(--foreground)]"
        >
          <div className="flex flex-wrap items-center gap-3">
            <Button>primary 버튼</Button>
            <Button variant="outline">outline 버튼</Button>
            <StatusBadge tone="success">배송 완료</StatusBadge>
            <StatusBadge tone="warning">재고 적음</StatusBadge>
            <Checkbox defaultSelected>선택함</Checkbox>
          </div>
          <Field label="상호" name="guide-company" width="half" />
          {groups.map((g) => (
            <div key={g.title} className="grid gap-2">
              <h3 className="m-0 text-sm font-semibold">{g.title}</h3>
              <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-2 p-0">
                {g.roles.map((r) => (
                  <li
                    key={r}
                    className="flex min-w-0 items-center gap-2 text-sm"
                  >
                    <span
                      data-swatch={r}
                      aria-hidden
                      className="size-6 shrink-0 rounded-[var(--kui-ch-r)] border border-[var(--border)]"
                      style={{ background: `var(--${r})` }}
                    />
                    <span className="grid min-w-0">
                      <span className="[overflow-wrap:anywhere]">{r}</span>
                      <SrGap />
                      <span
                        data-value={r}
                        className="text-[var(--muted)] tabular-nums"
                      >
                        —
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Scope>
    </div>
  )
}
