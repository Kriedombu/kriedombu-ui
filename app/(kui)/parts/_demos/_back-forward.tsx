"use client"

import { AppLink, Button } from "kriedombu-ui"
import { BackForwardRefresh, useListQuery } from "kriedombu-ui/app/next"

import { DemoField } from "./_field"

const LINK = { display: "inline-block", minHeight: 24 }

/** 103 데모의 움직이는 페이지 — 목록(step 없음) ↔ 상세(?step=detail) · 해시 · 조건 바꾸기 */
export function BackForwardClient() {
  const { params, set } = useListQuery()
  const step = params.get("step") === "detail" ? "상세" : "목록"
  return (
    <div className="demo-col">
      <BackForwardRefresh />
      <p data-testid="step">지금 화면: {step}</p>
      <div className="demo-row">
        <AppLink
          href="/parts/back-forward-refresh?step=detail"
          style={LINK}
          data-testid="to-detail"
        >
          상세로
        </AppLink>
        <AppLink
          href="/parts/back-forward-refresh"
          style={LINK}
          data-testid="to-list"
        >
          목록으로
        </AppLink>
        <a href="#bfr-bottom" style={LINK} data-testid="to-hash">
          아래 위치로(해시)
        </a>
        <Button
          variant="outline"
          size="sm"
          data-testid="filter"
          onPress={() =>
            set({ status: params.get("status") === "ship" ? null : "ship" })
          }
        >
          조건 변경
        </Button>
      </div>
      <DemoField label="적던 글" name="bfr-memo" />
      <div style={{ height: 1400 }} aria-hidden="true" />
      <p id="bfr-bottom" data-testid="bottom">
        아래 위치
      </p>
    </div>
  )
}
