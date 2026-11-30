"use client"

import { useState } from "react"
import { Button, RadarChart } from "kriedombu-ui"

const AXES = ["단맛", "신맛", "감칠맛", "바디", "향", "여운"]
const SETS = [
  [0.7, 0.45, 0.8, 0.5, 0.9, 0.6],
  [0.3, 0.9, 0.4, 0.8, 0.5, 0.7],
]

/** 99 값이 바뀔 때 — 영역이 가운데에서 다시 펼쳐짐(W2 D2 99) */
export function RadarChange() {
  const [i, setI] = useState(0)
  return (
    <div className="demo-row" style={{ alignItems: "start" }}>
      <RadarChart
        data-testid="radar-change"
        label="바뀌는 맛"
        data={AXES.map((label, k) => ({ label, value: SETS[i][k] }))}
      />
      <Button
        variant="outline"
        data-testid="radar-swap"
        onPress={() => setI((v) => 1 - v)}
      >
        다른 술 보기
      </Button>
    </div>
  )
}
