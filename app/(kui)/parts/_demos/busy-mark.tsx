"use client"

import { BusyMark, Button } from "kriedombu-ui"

import { Section } from "./_section"

export default function BusyMarkDemo() {
  return (
    <>
      <Section id="alone" title="따로">
        <div className="demo-row">
          <BusyMark label="저장하는 중입니다" data-testid="alone" />
        </div>
      </Section>
      <Section id="inside" title="단추 안">
        <div className="demo-row">
          <Button isPending pendingLabel="저장 중" data-testid="inside">
            저장
          </Button>
        </div>
      </Section>
    </>
  )
}
