// 컴포넌트 데모의 등록표 — 컴포넌트를 더하는 쪽은 자기 묶음의 파일 하나만 고친다(_registry/<묶음>.ts)
import type { ComponentType } from "react"

import type { LayerName } from "./layers"

import { BUTTON } from "./_registry/button"
import { CHOICE } from "./_registry/choice"
import { INPUT } from "./_registry/input"
import { OVERLAY } from "./_registry/overlay"
import { STATUS } from "./_registry/status"
import { TABLE } from "./_registry/table"
import { CARD } from "./_registry/card"
import { PHOTO } from "./_registry/photo"
import { CHART } from "./_registry/chart"
import { LAYOUT } from "./_registry/layout"
import { NAV } from "./_registry/nav"
import { TEXT } from "./_registry/text"
import { FRAME } from "./_registry/frame"
import { BEHAVIOR } from "./_registry/behavior"

export type Part = {
  /** 컴포넌트 목록 번호 */
  no: string
  slug: string
  name: string
  title: string
  group: string
  /** Atomic Design 층(./layers.ts) — 층 값은 이 줄에만 둔다. 빠지면 check:layers가 빨강 */
  layer: LayerName
  /** 앱 공용 진입점(결정 104 ②) — 디자인 시스템 공개 진입점(kriedombu-ui)이 아닌 곳에서 부를 때만. 「kriedombu-ui/app · kriedombu-ui/app/next」 꼴 · 맞는지는 check:contract */
  entry?: string
  /** 이름이 공개 이름(내보낸 이름)이 아닐 때 닿는 공개 이름 — 「TextArea」 · 「Toaster · notify」 꼴. 없거나 틀리면 check:contract가 빨강(D5 찾은 것 13) */
  reach?: string
  load: () => Promise<{ default: ComponentType }>
}

export const PARTS: Part[] = [
  ...BUTTON,
  ...CHOICE,
  ...INPUT,
  ...OVERLAY,
  ...STATUS,
  ...TABLE,
  ...CARD,
  ...PHOTO,
  ...CHART,
  ...LAYOUT,
  ...NAV,
  ...TEXT,
  ...FRAME,
  ...BEHAVIOR,
]
