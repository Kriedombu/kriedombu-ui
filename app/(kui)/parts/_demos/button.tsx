"use client"

import { useState } from "react"
import { Pencil, Plus, Trash2 } from "lucide-react"
import { Button } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const VARIANTS = [
  "primary",
  "secondary",
  "outline",
  "ghost",
  "danger",
  "text",
] as const

export default function ButtonDemo() {
  const [busy, setBusy] = useState(false)
  const [count, setCount] = useState(0)
  const [saved, setSaved] = useState(false)
  const [submits, setSubmits] = useState(0)
  const [posted, setPosted] = useState("")
  return (
    <>
      <Section id="variants" title="variant 여섯">
        <div className="demo-row">
          {VARIANTS.map((v) => (
            <Button key={v} variant={v} data-testid={`v-${v}`}>
              주문 저장
            </Button>
          ))}
        </div>
        <div className="demo-row">
          <Button variant="outline" tone="danger">
            주문 취소
          </Button>
          <Button variant="ghost" tone="danger">
            거래 정지
          </Button>
          <Button variant="text" tone="danger">
            제거
          </Button>
        </div>
      </Section>
      <Section id="sizes" title="크기">
        <div className="demo-row">
          <Button data-testid="md">저장</Button>
          <Button data-testid="sm" size="sm" variant="outline">
            수정
          </Button>
          <Button data-testid="xs" size="xs" variant="outline">
            입금 확인
          </Button>
        </div>
      </Section>
      <Section id="icons" title="아이콘">
        <div className="demo-row">
          <Button startIcon={<Plus />}>상품 등록</Button>
          <Button variant="outline" startIcon={<Pencil />}>
            수정
          </Button>
          <Button variant="danger" startIcon={<Trash2 />}>
            삭제
          </Button>
        </div>
      </Section>
      <Section id="disabled" title="비활성">
        <div className="demo-row">
          {VARIANTS.map((v) => (
            <Button key={v} variant={v} isDisabled>
              주문 저장
            </Button>
          ))}
        </div>
      </Section>
      <Section
        id="pending"
        title="처리 중"
        note="처리 중 글을 보이는 버튼(showPendingLabel)은 스피너의 자리를 spinnerPlacement로 고름 — 「저장 중」 앞(start · 기본) · 뒤(end). 글을 보이지 않는 처리 중은 가운데"
      >
        <div className="demo-row">
          <Button
            data-testid="pend"
            isPending={busy}
            pendingLabel="저장 중"
            onPress={() => {
              setCount((c) => c + 1)
              setBusy(true)
              setTimeout(() => setBusy(false), 1500)
            }}
          >
            변경 사항 저장
          </Button>
          <TestOut data-testid="pend-count">{count}</TestOut>
          <Button
            data-testid="pend-label"
            isPending
            pendingLabel="저장 중"
            showPendingLabel
          >
            저장
          </Button>
          <Button
            data-testid="pend-label-end"
            isPending
            pendingLabel="저장 중"
            showPendingLabel
            spinnerPlacement="end"
          >
            저장
          </Button>
          <Button variant="outline" isPending startIcon={<Pencil />}>
            수정
          </Button>
        </div>
        <form
          className="demo-row"
          data-testid="pend-form"
          onSubmit={(e) => {
            e.preventDefault()
            setSubmits((n) => n + 1)
            setBusy(true)
            setTimeout(() => setBusy(false), 1500)
          }}
        >
          <input
            aria-label="이름"
            name="name"
            className="max-w-full min-w-0 border px-2"
          />
          <Button type="submit" isPending={busy}>
            제출
          </Button>
          <TestOut data-testid="submits">{submits}</TestOut>
        </form>
      </Section>
      <Section id="labels" title="글이 바뀌는 버튼">
        <div className="demo-row">
          <Button
            data-testid="stable"
            variant="outline"
            labels={["장바구니에 담기", "담았습니다"]}
            onPress={() => setSaved((v) => !v)}
          >
            {saved ? "담았습니다" : "장바구니에 담기"}
          </Button>
        </div>
      </Section>
      <Section id="full" title="꽉 채움">
        <Button fullWidth data-testid="full">
          결제하기
        </Button>
        <div className="demo-scroll" data-scroll-x="">
          <div className="demo-box" style={{ width: 480 }}>
            <Button fullWidth="narrow" data-testid="narrow-480">
              결제하기
            </Button>
          </div>
          <div className="demo-box" style={{ width: 481 }}>
            <Button fullWidth="narrow" data-testid="narrow-481">
              결제하기
            </Button>
          </div>
        </div>
      </Section>
      <Section id="long" title="긴 글">
        <div className="demo-col">
          <div>
            <Button>{KO60}</Button>
          </div>
          <div>
            <Button variant="outline">{EN60}</Button>
          </div>
          <div>
            <Button variant="text">{KO60}</Button>
          </div>
        </div>
      </Section>
      <Section id="submit" title="값이 다른 제출 버튼 둘">
        <form
          className="demo-row"
          data-testid="two"
          onSubmit={(e) => {
            e.preventDefault()
            const b = (e.nativeEvent as SubmitEvent)
              .submitter as HTMLButtonElement
            setPosted(`${b.name}=${b.value}`)
          }}
        >
          <Button type="submit" name="act" value="save">
            임시 저장
          </Button>
          <Button type="submit" name="act" value="send" variant="outline">
            보내기
          </Button>
          <TestOut data-testid="posted">{posted}</TestOut>
        </form>
      </Section>
    </>
  )
}
