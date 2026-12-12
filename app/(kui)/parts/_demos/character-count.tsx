"use client"

import { useState } from "react"
import { Field, TextArea } from "kriedombu-ui"

import { COLS } from "./_cols"
import { KO60, Section } from "./_section"

export default function CharacterCountDemo() {
  const [a, setA] = useState("")
  const [b, setB] = useState("")
  const [c, setC] = useState("")
  return (
    <>
      <Section id="block" title="한도에서 막음(23)">
        <div style={COLS}>
          <TextArea
            data-testid="block"
            label="메모"
            rows={2}
            showCount
            maxLength={100}
            description="100자까지 적을 수 있습니다."
            value={a}
            onChange={setA}
          />
          <Field
            data-testid="both"
            label="막음 10 · 보임 8"
            showCount
            maxLength={10}
            countMax={8}
          />
          <Field data-testid="only" label="한도 없이 세기" showCount />
        </div>
      </Section>
      <Section
        id="over"
        title="넘겨 적고 오류(23+)"
        note="「상호」의 오류 글은 앱이 서버의 답(이미 등록된 상호)을 전달한 것 — 글자 수가 넘치면 넘침(컴포넌트의 글)이 앱의 오류 · 주의보다 앞섬"
      >
        <div style={COLS}>
          <TextArea
            data-testid="over"
            label="한 줄 소개"
            rows={2}
            showCount
            countMax={30}
            description="30자까지 적을 수 있습니다."
            value={b}
            onChange={setB}
          />
          <Field
            data-testid="start-over"
            label="처음부터 넘침"
            showCount
            countMax={5}
            defaultValue="여섯글자넘음"
            errorMessage="이미 등록된 상호입니다."
            warningMessage="사업자 등록증의 상호와 다릅니다."
          />
          <Field
            data-testid="app-error"
            label="상호"
            showCount
            countMax={30}
            defaultValue="나란상사"
            errorMessage="이미 등록된 상호입니다."
          />
        </div>
      </Section>
      <Section
        id="count-by"
        title="세는 법"
        note="보이는 글자(grapheme) — 👍🏽 · 👨‍👩‍👧 · 🇰🇷 · 풀어 쓴 한글 한 음절이 모두 1 / 코드 포인트(codepoint) — 👍🏽 2 · 🇰🇷 2 · 가족 5 / 기본(UTF-16 — 브라우저 maxlength와 같음) — 🍊 2 · 👍🏽 4 · 가족 8. 서버가 세는 법에 맞춰 고른다"
      >
        <Field
          data-testid="by"
          label="보이는 글자로(grapheme)"
          showCount
          maxLength={3}
          countBy="grapheme"
          value={c}
          onChange={setC}
        />
        <Field
          data-testid="by-cp"
          label="코드 포인트로(codepoint)"
          showCount
          maxLength={4}
          countBy="codepoint"
        />
        <Field
          data-testid="default-by"
          label="기본(UTF-16 — 그림 글자 둘)"
          showCount
          countMax={10}
          defaultValue="🍊"
        />
      </Section>
      <Section id="states" title="상태">
        <div style={COLS}>
          <Field
            data-testid="ro"
            label="읽기 전용"
            showCount
            countMax={30}
            isReadOnly
            defaultValue="고정된 글"
          />
          <Field
            data-testid="dis"
            label="비활성"
            showCount
            countMax={30}
            isDisabled
            defaultValue="고정된 글"
          />
          <Field
            data-testid="warn"
            label="주의"
            showCount
            countMax={30}
            warningMessage="확인이 필요합니다."
            defaultValue="글"
          />
          <Field
            data-testid="pend"
            label="저장 중"
            showCount
            countMax={30}
            isPending
            defaultValue="저장하는 글"
          />
        </div>
      </Section>
      <Section id="long" title="긴 도움말 · 긴 오류">
        <div style={{ maxWidth: 328 }} className="demo-col">
          <Field
            data-testid="long-help"
            label="메모"
            showCount
            countMax={100}
            description={KO60}
          />
          <Field
            data-testid="long-error"
            label="메모"
            showCount
            countMax={100}
            errorMessage={KO60}
          />
          <Field
            data-testid="short"
            label="메모"
            showCount
            countMax={100}
            description="짧은 도움말"
          />
        </div>
      </Section>
    </>
  )
}
