"use client"

// 밀도 · radius · 테마의 컨텍스트 — 포털로 나가는 다이얼로그 · 목록 · 토스트가 연 스코프의 값을 물려받게 한다(명세 00-공통 3 · 05 50-1)
import { createContext, useContext, useMemo, type ReactNode } from "react"

export type Density = "compact" | "regular" | "roomy"
export type Radius = "base" | "up"
export type ThemeMode = "light" | "dark"

export type ScopeValue = {
  density?: Density
  radius?: Radius
  /** 영역만 다크 · 라이트로 감쌀 때 — 그 앱 테마의 값을 따르고(겹치면 가장 가까운 mode) 바탕은 칠하지 않는다. 짙은 패널은 반전 패널 역할(--inverse …) */
  mode?: ThemeMode
  /** 한 앱에 테마가 여럿일 때의 이름 */
  theme?: string
}

const DENSITY = ["compact", "regular", "roomy"]
const RADIUS = ["base", "up"]
const ScopeContext = createContext<ScopeValue>({})

const clean = (v: ScopeValue): ScopeValue => ({
  // 모르는 값은 물려받은 값 그대로(05 60-33)
  ...(v.density && DENSITY.includes(v.density) && { density: v.density }),
  ...(v.radius && RADIUS.includes(v.radius) && { radius: v.radius }),
  ...(v.mode && { mode: v.mode }),
  ...(v.theme && { theme: v.theme }),
})

export const scopeAttrs = (v: ScopeValue) => ({
  "data-density": v.density,
  "data-radius": v.radius,
  "data-theme": v.mode,
  "data-kui-theme": v.theme,
})

export function useScope(): ScopeValue {
  return useContext(ScopeContext)
}

/** 포털 루트에 적을 속성 */
export function useScopeAttrs() {
  return scopeAttrs(useScope())
}

export type ScopeProps = ScopeValue & { children: ReactNode }

/** 스코프 — 안의 컴포넌트와 거기서 연 다이얼로그가 이 값을 쓴다. 자리를 차지하지 않는다 */
export function Scope({ children, ...value }: ScopeProps) {
  const parent = useScope()
  const { density, radius, mode, theme } = value
  const own = useMemo(
    () => clean({ density, radius, mode, theme }),
    [density, radius, mode, theme]
  )
  const merged = useMemo(() => ({ ...parent, ...own }), [parent, own])
  return (
    <ScopeContext.Provider value={merged}>
      <div data-slot="scope" className="kui-scope" {...scopeAttrs(merged)}>
        {children}
      </div>
    </ScopeContext.Provider>
  )
}
