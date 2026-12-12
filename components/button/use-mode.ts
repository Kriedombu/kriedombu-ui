"use client"

// 화면 모드 — 전달하면 제어됨, 전달하지 않으면 useTheme(106)의 값
import { useSyncExternalStore } from "react"

import {
  resolveMode,
  type ModeChoice,
  type ResolvedMode,
} from "../behavior/theme.ts"
import { useTheme } from "../behavior/use-theme.tsx"

export type ModeProps = {
  mode?: ModeChoice
  onModeChange?: (mode: ModeChoice) => void
}

const watchDevice = (cb: () => void) => {
  const m = matchMedia("(prefers-color-scheme: dark)")
  m.addEventListener("change", cb)
  return () => m.removeEventListener("change", cb)
}

export function useMode({ mode, onModeChange }: ModeProps) {
  const own = useTheme()
  const device = useSyncExternalStore(
    watchDevice,
    () => resolveMode("system"),
    () => "light" as ResolvedMode
  )
  const isControlled = mode !== undefined
  return {
    isControlled,
    mode: mode ?? own.mode,
    theme: !isControlled ? own.theme : mode === "system" ? device : mode,
    setMode: (next: ModeChoice) => {
      if (!isControlled) own.setMode(next)
      onModeChange?.(next)
    },
  }
}
