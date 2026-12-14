"use client"

// 사이트 전체의 「미리보기 설정」 — 테마 · 밀도 · radius 하나를 헤더 설정 메뉴 · 소개 페이지 설정 줄 · 문서의 예제 상자가 함께 쓴다(결정 221).
// 값은 브라우저에 남겨(localStorage) 페이지를 옮겨도 같다. 라이트 · 다크는 사이트 전체 모드(useTheme — 헤더 버튼과 같은 값)다.
// 설정은 장식이 아니다: 고르면 판 · 예제 상자 안의 실제 컴포넌트가 그 토큰 값으로 다시 그려진다
import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react"

import {
  Scope,
  SegmentedControl,
  useTheme,
  type Density,
  type Radius,
} from "kriedombu-ui"

import SEEDS from "../../_themes/seeds.json"
import "./intro.css"

/** 테마 — 크리돔부 메인 색(청록 · 기본) · 이름 붙은 둘(웹 · 어드민 — components/themes) · 시드 색에서 만든 것(app/_themes/seeds.json) */
const KRIEDOMBU = "seed-8"
export const THEMES: readonly { id: string; name: string; color: string }[] = [
  { id: KRIEDOMBU, name: "크리돔부", color: "#0a7376" },
  { id: "web", name: "웹", color: "#5d811e" },
  { id: "admin", name: "어드민", color: "#56771c" },
  ...SEEDS.filter((s) => s.id !== "seed-6" && s.id !== KRIEDOMBU).map((s) => ({
    id: s.id,
    name: s.name.replace(/\(.*\)$/, ""),
    color: s.seed,
  })),
]

type Play = {
  theme: string
  density: Density
  radius: Radius
  setTheme: (v: string) => void
  setDensity: (v: Density) => void
  setRadius: (v: Radius) => void
}
const PlayContext = createContext<Play | null>(null)

export function usePlay(): Play {
  const v = useContext(PlayContext)
  if (!v) throw new Error("PlayProvider 밖")
  return v
}

/** 저장 — 열쇠 하나에 셋을 함께. 서버 · 첫 그리기는 기본값(크리돔부 · 보통 · 기본) */
const KEY = "kui-docs-preview"
type Stored = { theme: string; density: Density; radius: Radius }
export const PLAY_BASE: Stored = {
  theme: KRIEDOMBU,
  density: "regular",
  radius: "base",
}
const DENSITY_IDS: readonly string[] = ["compact", "regular", "roomy"]
const RADIUS_IDS: readonly string[] = ["base", "up"]
const listeners = new Set<() => void>()
let cache: { raw: string | null; value: Stored } = {
  raw: null,
  value: PLAY_BASE,
}
function read(): Stored {
  let raw: string | null = null
  try {
    raw = window.localStorage.getItem(KEY)
  } catch {
    // 저장소를 막은 브라우저 — 기본값
  }
  if (raw === cache.raw) return cache.value
  let value = PLAY_BASE
  try {
    const v = JSON.parse(raw ?? "{}") as Partial<Stored>
    value = {
      theme: THEMES.some((t) => t.id === v.theme) ? v.theme! : PLAY_BASE.theme,
      density: DENSITY_IDS.includes(v.density ?? "")
        ? v.density!
        : PLAY_BASE.density,
      radius: RADIUS_IDS.includes(v.radius ?? "")
        ? v.radius!
        : PLAY_BASE.radius,
    }
  } catch {
    // 깨진 값 — 기본값
  }
  cache = { raw, value }
  return value
}
function write(patch: Partial<Stored>) {
  const next = { ...read(), ...patch }
  const raw = JSON.stringify(next)
  cache = { raw, value: next }
  try {
    window.localStorage.setItem(KEY, raw)
  } catch {
    // 저장하지 못해도 이 페이지에서는 바뀐다
  }
  listeners.forEach((l) => l())
}
function subscribe(l: () => void) {
  listeners.add(l)
  window.addEventListener("storage", l)
  return () => {
    listeners.delete(l)
    window.removeEventListener("storage", l)
  }
}
const serverValue = () => PLAY_BASE
const setTheme = (v: string) => write({ theme: v })
const setDensity = (v: Density) => write({ density: v })
const setRadius = (v: Radius) => write({ radius: v })

export function PlayProvider({ children }: { children: ReactNode }) {
  const { theme, density, radius } = useSyncExternalStore(
    subscribe,
    read,
    serverValue
  )
  const value = useMemo(
    () => ({
      theme,
      density,
      radius,
      setTheme,
      setDensity,
      setRadius,
    }),
    [theme, density, radius]
  )
  return <PlayContext.Provider value={value}>{children}</PlayContext.Provider>
}

/** 페이지 전체 — 고른 테마의 강조 · 글 · 링크 색을 페이지 어디서나 쓴다(첫 화면의 버튼 · 글 링크 · 다른 섹션의 실물).
 * 페이지 바탕만 사이트의 무채색으로 되돌린다(.sc-neutral — showcase.css). 실물이 놓이는 판 · 무대는 안쪽 스코프가 테마 바탕을 다시 준다 */
export function PlayPage({ children }: { children: ReactNode }) {
  const { theme } = usePlay()
  return (
    <Scope theme={theme}>
      <div className="in sc-neutral">{children}</div>
    </Scope>
  )
}

/** 보기 설정을 따르는 영역 — 안의 컴포넌트와 거기서 연 다이얼로그 · 메뉴 · 토스트까지 */
export function PlayScope({ children }: { children: ReactNode }) {
  const { theme, density, radius } = usePlay()
  return (
    <Scope theme={theme} density={density} radius={radius}>
      {children}
    </Scope>
  )
}

const DENSITIES = [
  { value: "compact", label: "촘촘" },
  { value: "regular", label: "보통" },
  { value: "roomy", label: "넉넉" },
]
const RADII = [
  { value: "base", label: "기본" },
  { value: "up", label: "둥글게" },
]
const MODES = [
  { value: "light", label: "라이트" },
  { value: "dark", label: "다크" },
]

/** 설정 줄 — 테마 색 점 · 밀도 · radius · 모드 */
export function PlayControls({ idPrefix }: { idPrefix: string }) {
  const { theme, density, radius, setTheme, setDensity, setRadius } = usePlay()
  const mode = useTheme()
  const current = THEMES.find((t) => t.id === theme)
  return (
    <div className="in-ctl">
      <div className="in-ctl-g in-ctl-theme">
        <span className="in-ctl-l" id={`${idPrefix}-theme`}>
          테마 <b>{current?.name}</b>
        </span>
        <div
          className="in-sw"
          role="group"
          aria-labelledby={`${idPrefix}-theme`}
        >
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={t.id === theme}
              aria-label={t.name}
              title={t.name}
              className="in-sw-b"
              style={{ "--in-sw": t.color } as React.CSSProperties}
              onClick={() => setTheme(t.id)}
            />
          ))}
        </div>
      </div>
      <div className="in-ctl-g">
        <SegmentedControl
          label="밀도"
          options={DENSITIES}
          value={density}
          onChange={(v) => v && setDensity(v as Density)}
        />
      </div>
      <div className="in-ctl-g">
        <SegmentedControl
          label="Radius"
          options={RADII}
          value={radius}
          onChange={(v) => v && setRadius(v as Radius)}
        />
      </div>
      <div className="in-ctl-g">
        <SegmentedControl
          label="모드"
          options={MODES}
          value={mode.theme}
          onChange={(v) => v && mode.setMode(v as "light" | "dark")}
        />
      </div>
    </div>
  )
}
