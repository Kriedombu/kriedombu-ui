"use client"

import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react"

import {
  applyMode,
  chooseMode,
  createThemeScript,
  readMode,
  resolveMode,
  subscribeMode,
  type ModeChoice,
  type ResolvedMode,
  type ThemeConfig,
} from "./theme.ts"

const DEFAULT: ThemeConfig = {
  storageKey: "theme",
  colors: { light: "#ffffff", dark: "#12140f" },
}
const ThemeContext = createContext<ThemeConfig>(DEFAULT)

/**
 * 앱의 저장 열쇠 · 주소창 색을 안에 알린다 + 모드를 늘 맞춘다(다른 탭 · 기기 설정 · 개발 모드의 다시 붙기)
 * @root 앱 루트에 한 번 — docs/getting-started.md 섹션 5(check:usage ⑪)
 */
export function ThemeConfigProvider({
  config,
  children,
}: {
  config: ThemeConfig
  children: ReactNode
}) {
  const { storageKey } = config
  const { light, dark } = config.colors
  const value = useMemo(
    () => ({ storageKey, colors: { light, dark } }),
    [storageKey, light, dark]
  )
  return (
    <ThemeContext.Provider value={value}>
      <ThemeSync />
      {children}
    </ThemeContext.Provider>
  )
}

/** 그린 뒤 다시 붙이고 바뀔 때마다 붙인다 */
export function ThemeSync() {
  const config = useContext(ThemeContext)
  useLayoutEffect(() => {
    applyMode(config)
    return subscribeMode(config, () => applyMode(config))
  }, [config])
  return null
}

/**
 * <head>에 하나 — 첫 렌더 전에 모드를 정한다
 * @root 앱 루트에 한 번 — docs/getting-started.md 섹션 5(check:usage ⑪)
 */
export function ThemeScript({
  config = DEFAULT,
  nonce,
}: {
  config?: ThemeConfig
  nonce?: string
}) {
  return (
    <script
      nonce={nonce}
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: createThemeScript(config) }}
    />
  )
}

/** 지금 모드 — 서버와 하이드레이션 전은 시스템 · 라이트 */
export function useTheme(): {
  mode: ModeChoice
  theme: ResolvedMode
  setMode: (mode: ModeChoice) => void
} {
  const config = useContext(ThemeContext)
  const sub = useCallback(
    (cb: () => void) => subscribeMode(config, cb),
    [config]
  )
  const mode = useSyncExternalStore(
    sub,
    () => readMode(config),
    () => "system" as ModeChoice
  )
  const theme = useSyncExternalStore(
    sub,
    () => resolveMode(readMode(config)),
    () => "light" as ResolvedMode
  )
  const setMode = useCallback(
    (m: ModeChoice) => chooseMode(config, m),
    [config]
  )
  return { mode, theme, setMode }
}
