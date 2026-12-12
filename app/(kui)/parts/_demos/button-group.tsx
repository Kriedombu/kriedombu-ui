"use client"

import { useState } from "react"
import { Button, ButtonGroup, ButtonLink, IconButton } from "kriedombu-ui"
import { Pencil } from "lucide-react"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const WIDTHS = [480, 481, 360]

export default function ButtonGroupDemo() {
  const [busy, setBusy] = useState(false)
  const [log, setLog] = useState<string[]>([])
  const [sent, setSent] = useState(0)
  const add = (s: string) => setLog((l) => [...l, s])
  return (
    <>
      <Section id="basic" title="다이얼로그 바닥 · 헤더(끝) — 폼 끝(시작)">
        <ButtonGroup aria-label="주문 동작" data-testid="end">
          <Button variant="outline" data-testid="end-cancel">
            취소
          </Button>
          <Button data-testid="end-save">저장</Button>
        </ButtonGroup>
        <ButtonGroup align="start" data-testid="start">
          <Button variant="outline">취소</Button>
          <Button>저장</Button>
        </ButtonGroup>
      </Section>
      <Section
        id="pending"
        title="처리 중 — 취소와 링크는 잠기고 primary 버튼이 처리 중"
      >
        <form
          data-testid="form"
          className="demo-col"
          onSubmit={(e) => {
            e.preventDefault()
            setSent((n) => n + 1)
            setBusy(true)
            setTimeout(() => setBusy(false), 1500)
          }}
        >
          <input
            aria-label="거래처"
            name="name"
            className="w-48 border px-2"
            data-testid="field"
          />
          <ButtonGroup align="start" isPending={busy} data-testid="pend">
            <ButtonLink
              href="/parts/button"
              variant="ghost"
              data-testid="pend-link"
            >
              목록으로
            </ButtonLink>
            <Button
              variant="outline"
              data-testid="pend-cancel"
              onPress={() => add("취소")}
            >
              취소
            </Button>
            <Button type="submit" data-testid="pend-save">
              저장
            </Button>
          </ButtonGroup>
        </form>
        <TestOut data-testid="sent">{sent}</TestOut>
        <TestOut data-testid="log">{log.join(",")}</TestOut>
        <ButtonGroup isPending data-testid="locked">
          <>
            <IconButton label="수정" icon={<Pencil />} data-testid="l-icon" />
            <Button variant="outline" data-testid="l-other">
              취소
            </Button>
          </>
          <Button data-testid="l-main" labels={["보내기"]}>
            보내기
          </Button>
          <ButtonLink
            href="/icon.svg"
            download={() => "a.svg"}
            variant="outline"
            data-testid="l-link"
          >
            내려받기
          </ButtonLink>
        </ButtonGroup>
      </Section>
      <Section id="narrow" title="부모 480 · 481 · 360">
        <div className="demo-scroll" data-scroll-x="">
          {WIDTHS.map((w) => (
            <div
              key={w}
              className="demo-box demo-col"
              style={{ width: w }}
              data-testid={`w-${w}`}
            >
              <ButtonGroup data-testid={`two-${w}`}>
                <Button variant="outline">취소</Button>
                <Button>저장</Button>
              </ButtonGroup>
              <ButtonGroup data-testid={`one-${w}`}>
                <Button>저장</Button>
              </ButtonGroup>
              <ButtonGroup data-testid={`three-${w}`}>
                <Button variant="ghost">뒤로</Button>
                <Button variant="outline">취소</Button>
                <Button>저장</Button>
              </ButtonGroup>
              <ButtonGroup data-testid={`long-${w}`}>
                <Button variant="outline">
                  변경 사항을 저장하지 않고 닫기
                </Button>
                <Button>변경 사항을 저장하고 계속 작성</Button>
              </ButtonGroup>
              <ButtonGroup stackNarrow={false} data-testid={`keep-${w}`}>
                <Button variant="outline">취소</Button>
                <Button>저장</Button>
              </ButtonGroup>
            </div>
          ))}
        </div>
      </Section>
      <Section id="many" title="넷 이상">
        <ButtonGroup data-testid="many">
          <Button variant="outline">주문서 인쇄</Button>
          <Button variant="outline">견적서 보내기</Button>
          <Button variant="outline">거래 명세서</Button>
          <Button variant="outline">취소</Button>
          <Button>저장</Button>
        </ButtonGroup>
      </Section>
      <Section id="long" title="긴 글">
        <ButtonGroup align="start" data-testid="text">
          <Button variant="outline">{KO60}</Button>
          <Button>{EN60}</Button>
        </ButtonGroup>
      </Section>
    </>
  )
}
