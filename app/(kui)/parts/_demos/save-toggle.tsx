"use client"

import { useState } from "react"
import { ButtonLink, SaveToggle } from "kriedombu-ui"

import { useFailingSave } from "./_failing-save"
import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

export default function SaveToggleDemo() {
  const [log, setLog] = useState<string[]>([])
  const [on, change] = useFailingSave(false, 400)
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
          <TestOut data-testid="log">{log.join(",")}</TestOut>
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
        <TestOut data-testid="guest-count">{guest}</TestOut>
      </Section>
      <Section
        id="states"
        title="조절됨 · 잠금 · 비활성"
        note="조절됨: 저장 실패를 흉내 냄 — 켜졌다가 0.4초 뒤 되돌아감(앱이 제어(controlled)하고, 실패하면 앱이 되살림). 잠금: 응답을 기다리는 동안 눌러도 나가지 않음. 비활성: 누를 수 없음"
      >
        <div className="demo-row">
          <SaveToggle isSelected={on} onChange={change} data-testid="fails" />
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
          <TestOut data-testid="locked">{locked}</TestOut>
        </div>
      </Section>
      <Section
        id="long"
        title="긴 대상 — 카드 안"
        note="대상 이름이 60자(한글 · 영문 한 낱말)여도 너비 160 카드 안에서 버튼이 넘치지 않음 — 보이는 글은 「찜하기」 그대로이고 대상 이름은 화면 읽기 이름에만 붙음"
      >
        <div style={{ maxWidth: 160 }} data-testid="card">
          <SaveToggle itemLabel={KO60} />
          <SaveToggle itemLabel={EN60} defaultSelected />
        </div>
      </Section>
    </>
  )
}
