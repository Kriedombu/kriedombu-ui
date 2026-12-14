"use client"

// 구현 섹션의 「코드 옆 결과」 — 옆 코드 블록의 코드를 그대로 그린 것(README Quick start · 고친 린트 예)
import type { ReactNode } from "react"

import {
  Button,
  Columns,
  Field,
  FormFrame,
  Panel,
  Scope,
  notify,
} from "kriedombu-ui"

import { usePlay } from "./play"

/** 결과 상자 — 페이지에서 고른 테마 · 보통 밀도로 그린다 */
export function LiveBox({ children }: { children: ReactNode }) {
  const { theme } = usePlay()
  return (
    <Scope theme={theme} density="regular" radius="base">
      <div className="in-pair-live">{children}</div>
    </Scope>
  )
}

/** README Quick start의 코드 */
export function QuickStartLive() {
  return (
    <FormFrame
      aria-label="거래처"
      onSubmit={(e) => {
        e.preventDefault()
        notify.success("거래처를 저장했습니다")
      }}
      actions={<Button type="submit">저장</Button>}
    >
      <Field label="상호" name="company" isRequired />
    </FormFrame>
  )
}

/** 린트 예의 고친 코드 */
export function FixedLive() {
  return (
    <Columns count={3}>
      <Panel title="저장">
        <Button>저장</Button>
      </Panel>
    </Columns>
  )
}
