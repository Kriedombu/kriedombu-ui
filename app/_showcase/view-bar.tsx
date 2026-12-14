"use client"

import { useRouter } from "next/navigation"

import {
  BottomSheet,
  Button,
  Panel,
  Row,
  SegmentedControl,
  Select,
  useTheme,
} from "kriedombu-ui"

import SEEDS from "../_themes/seeds.json"

// 선택지는 쇼케이스 첫 화면 보기 막대(app/(showcase)/showcase/body.tsx — 결정 203)와 같은 값 · 같은 이름
const DEFAULT = "default"
const THEMES = [
  { value: DEFAULT, label: "기본" },
  { value: "web", label: "웹" },
  { value: "admin", label: "어드민" },
  ...SEEDS.map((s) => ({ value: s.id, label: `시드 — ${s.name}` })),
]
const MODES = [
  { value: "system", label: "시스템" },
  { value: "light", label: "라이트" },
  { value: "dark", label: "다크" },
]
const DENSITIES = [
  { value: "compact", label: "촘촘" },
  { value: "regular", label: "보통" },
  { value: "roomy", label: "넉넉" },
]
const RADII = [
  { value: "base", label: "기본" },
  { value: "up", label: "크게" },
]
/** 기본값이면 주소에서 뺀다 — 기본 상태의 주소는 /parts/<slug> 그대로 */
const BASE = { theme: DEFAULT, density: "regular", radius: "base" } as const
type Key = keyof typeof BASE

/**
 * 컴포넌트 상세의 보기 막대(결정 207 — 공개 빌드에서만) — 테마 · 밀도 · radius는 주소(?theme · ?density · ?radius — 데모를 감싼 Scope가
 * 이미 읽는 값)를 router.replace로 바꾼다(보기 설정은 이동이 아니라 기록을 쌓지 않음 · 새로고침 · 링크 공유에 남음 · 스크롤 그대로).
 * 모드는 useTheme().setMode — 페이지 전체 · 저장(결정 203 — Scope 모드는 바탕을 칠하지 않음). 640부터는 Panel, 그 아래는 BottomSheet
 */
export function PartViewBar({
  path,
  query,
}: {
  path: string
  query: Record<string, string>
}) {
  const router = useRouter()
  const { mode, setMode } = useTheme()
  const value = (k: Key) => query[k] ?? BASE[k]
  const set = (k: Key, v: string) => {
    const next = new URLSearchParams(query)
    if (v === BASE[k]) next.delete(k)
    else next.set(k, v)
    const qs = next.toString()
    router.replace(qs ? `${path}?${qs}` : path, { scroll: false })
  }
  const controls = (
    <Row gap="card" isWrap align="end">
      <Select
        label="테마"
        width="fit"
        options={THEMES}
        value={value("theme")}
        onChange={(v) => set("theme", String(v))}
      />
      <SegmentedControl
        label="모드"
        options={MODES}
        value={mode}
        onChange={(v) => setMode(v as typeof mode)}
      />
      <SegmentedControl
        label="밀도"
        options={DENSITIES}
        value={value("density")}
        onChange={(v) => set("density", String(v))}
      />
      <SegmentedControl
        label="radius"
        options={RADII}
        value={value("radius")}
        onChange={(v) => set("radius", String(v))}
      />
    </Row>
  )
  return (
    <>
      <div className="hidden sm:block">
        <Panel title="보기 설정" headingLevel={2}>
          {controls}
        </Panel>
      </div>
      <div className="sm:hidden">
        <BottomSheet
          trigger={<Button variant="outline">보기 설정</Button>}
          title="보기 설정"
        >
          {controls}
        </BottomSheet>
      </div>
    </>
  )
}
