"use client"

import { useState } from "react"
import { ButtonLink, SaveToggle } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"

export default function SaveToggleDemo() {
  const [log, setLog] = useState<string[]>([])
  const [on, setOn] = useState(false)
  const [guest, setGuest] = useState(0)
  const [locked, setLocked] = useState(0)
  return (
    <>
      <Section id="basic" title="찜하지 않음 · 찜함">
        <div className="demo-row">
          <SaveToggle
            data-testid="off"
            onChange={(v) => setLog((l) => [...l, String(v)])}
          />
          <SaveToggle data-testid="on" defaultSelected />
          <output data-testid="log">{log.join(",")}</output>
        </div>
      </Section>
      <Section id="items" title="여럿 — 이름에 대상">
        <div className="demo-row">
          <SaveToggle itemLabel="이중골 택배 박스" data-testid="item" />
          <SaveToggle itemLabel="완충 포장재" />
        </div>
      </Section>
      <Section id="guest" title="손님">
        <SaveToggle
          data-testid="guest"
          isGuest
          onChange={() => setGuest((n) => n + 1)}
          guestNotice={
            <div className="demo-row">
              <span>로그인하면 저장할 수 있습니다.</span>
              <ButtonLink href="/parts/button" size="sm" variant="outline">
                로그인
              </ButtonLink>
            </div>
          }
        />
        <output data-testid="guest-count">{guest}</output>
      </Section>
      <Section id="states" title="조절됨 · 잠금 · 비활성">
        <div className="demo-row">
          <SaveToggle
            isSelected={on}
            // 실패 — 바로 바뀌었다가 앱이 되살린다
            onChange={(v) => {
              setOn(v)
              setTimeout(() => setOn(!v), 400)
            }}
            data-testid="fails"
          />
          <SaveToggle
            isPending
            onChange={() => setLocked((n) => n + 1)}
            data-testid="pending"
          />
          <SaveToggle
            isDisabled
            onChange={() => setLocked((n) => n + 100)}
            data-testid="disabled"
          />
          <SaveToggle isDisabled defaultSelected />
          <output data-testid="locked">{locked}</output>
        </div>
      </Section>
      <Section id="long" title="긴 대상 — 카드 안">
        <div style={{ maxWidth: 160 }} data-testid="card">
          <SaveToggle itemLabel={KO60} />
          <SaveToggle itemLabel={EN60} defaultSelected />
        </div>
      </Section>
    </>
  )
}
