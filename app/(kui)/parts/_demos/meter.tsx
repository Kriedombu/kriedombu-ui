"use client"

import { useState } from "react"
import { Button, Meter } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"

export default function MeterDemo() {
  const [n, setN] = useState(7)
  return (
    <>
      <Section id="base" title="정원">
        <div style={{ maxWidth: 360 }} className="demo-col">
          <Meter
            data-testid="seats"
            label="정원"
            value={n}
            maxValue={30}
            valueLabel={`${n} / 30명`}
          />
          <Button
            variant="outline"
            data-testid="add"
            onPress={() => setN((v) => v + 1)}
          >
            한 명 더
          </Button>
        </div>
      </Section>
      <Section id="values" title="0 · 1 · 99 · 100 · 넘침 · 음수">
        <div style={{ maxWidth: 360 }} className="demo-col">
          {[0, 1, 99, 100].map((v) => (
            <Meter
              key={v}
              data-testid={`v-${v}`}
              label="이번 달 한도"
              value={v}
            />
          ))}
          <Meter
            data-testid="over"
            label="이번 달 한도"
            value={120}
            valueLabel="120 / 100 — 한도 넘음"
            tone="danger"
          />
          <Meter data-testid="minus" label="이번 달 한도" value={-5} />
          <Meter data-testid="clamped" label="이번 달 한도" value={130} />
        </div>
      </Section>
      <Section id="tones" title="가까움 · 넘음">
        <div style={{ maxWidth: 360 }} className="demo-col">
          <Meter
            data-testid="warning"
            label="이번 달 한도"
            value={92}
            valueLabel="92% — 얼마 남지 않음"
            tone="warning"
          />
          <Meter
            data-testid="danger"
            label="이번 달 한도"
            value={100}
            valueLabel="100% — 다 씀"
            tone="danger"
          />
        </div>
      </Section>
      <Section id="sample" title="시안 73과 같은 값 — 이번 달 한도 68%">
        <div style={{ maxWidth: 360 }}>
          <Meter data-testid="sample-68" label="이번 달 한도" value={68} />
        </div>
      </Section>
      <Section id="hidden" title="이름 감춤">
        <div style={{ maxWidth: 360 }}>
          <Meter
            data-testid="hidden"
            label="이번 달 한도"
            value={68}
            hideLabel
          />
        </div>
      </Section>
      <Section id="long" title="긴 글">
        <Meter
          label={KO60}
          value={30}
          valueLabel={KO60}
          data-testid="long-ko"
        />
        <Meter
          label={EN60}
          value={30}
          valueLabel={EN60}
          data-testid="long-en"
        />
      </Section>
    </>
  )
}
