"use client"

import { useState } from "react"
import { EmptyState, UndoList, type UndoItem } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const make = (names: string[]): UndoItem[] =>
  names.map((n, i) => ({
    id: `u${i}`,
    label: n,
    content: (
      <span>
        <span data-item-name="">{n}</span>
        <br />
        <span style={{ color: "var(--muted)" }}>저장한 상품</span>
      </span>
    ),
  }))
const THREE = make(["이중골 택배 박스", "친환경 완충재", "냉동 아이스팩"])

function Live({ id, layout }: { id: string; layout?: "list" | "grid" }) {
  const [removed, setRemoved] = useState<string[]>([])
  const [undone, setUndone] = useState<string[]>([])
  return (
    <>
      <UndoList
        data-testid={id}
        label="저장한 상품"
        layout={layout}
        items={THREE}
        onRemove={(x) => setRemoved((r) => [...r, x])}
        onUndo={(x) => setUndone((r) => [...r, x])}
        empty={<EmptyState variant="line" title="저장한 상품이 없습니다" />}
      />
      <TestOut data-testid={`${id}-removed`}>{removed.join(",")}</TestOut>
      <TestOut data-testid={`${id}-undone`}>{undone.join(",")}</TestOut>
    </>
  )
}

export default function UndoListDemo() {
  return (
    <>
      <Section id="list" title="삭제하면 그 위치에 글 + 실행 취소">
        <Live id="list" />
      </Section>
      <Section id="grid" title="grid — 셀 아래 버튼">
        <Live id="grid" layout="grid" />
      </Section>
      <Section id="refuse" title="서버가 거절하면(onRemove가 false) 되살아남">
        <UndoList
          data-testid="refuse"
          label="거절되는 목록"
          items={make(["거절되는 상품", "그대로인 상품"])}
          onRemove={() =>
            new Promise<boolean>((r) => setTimeout(() => r(false), 300))
          }
        />
      </Section>
      <Section id="long" title="긴 이름">
        <UndoList
          data-testid="long"
          label="긴 이름"
          items={make([KO60, EN60])}
        />
      </Section>
      <Section id="empty" title="처음부터 0개 · 1개">
        <UndoList
          data-testid="empty"
          label="빈 목록"
          items={[]}
          empty={<EmptyState variant="line" title="저장한 상품이 없습니다" />}
        />
        <UndoList
          data-testid="one"
          label="하나"
          items={make(["하나뿐인 상품"])}
        />
      </Section>
      <Section id="sample" title="시안 43과 같은 항목 — 이름 한 줄">
        <UndoList
          data-testid="sample-one"
          label="데모 한 줄"
          items={[
            {
              id: "s0",
              label: "친환경 완충재 벌집지 롤",
              content: <span>친환경 완충재 벌집지 롤</span>,
            },
          ]}
        />
      </Section>
    </>
  )
}
