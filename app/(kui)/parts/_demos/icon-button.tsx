"use client"

import { useState } from "react"
import { Bell, Pencil, Trash2 } from "lucide-react"
import { IconButton } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

export default function IconButtonDemo() {
  const [count, setCount] = useState(0)
  const [busy, setBusy] = useState(false)
  const [runs, setRuns] = useState(0)
  return (
    <>
      <Section id="variants" title="variant — 테두리 · 배경 없음">
        <div className="demo-row">
          <IconButton
            label="수정"
            icon={<Pencil />}
            data-testid="outline"
            onPress={() => setCount((n) => n + 1)}
          />
          <IconButton label="삭제" icon={<Trash2 />} />
          <IconButton
            label="알림"
            icon={<Bell />}
            variant="ghost"
            data-testid="ghost"
          />
          <IconButton
            label="거래 정지"
            icon={<Trash2 />}
            variant="ghost"
            tone="danger"
          />
          <IconButton
            label="영구 삭제"
            icon={<Trash2 />}
            tone="danger"
            data-testid="outline-danger"
          />
          <TestOut data-testid="count">{count}</TestOut>
        </div>
      </Section>
      <Section id="sizes" title="작은 크기">
        <div className="demo-row">
          <IconButton
            label="줄 수정"
            icon={<Pencil />}
            size="sm"
            data-testid="sm"
          />
          <IconButton
            label="줄 삭제"
            icon={<Trash2 />}
            size="sm"
            variant="ghost"
          />
        </div>
      </Section>
      <Section id="pending" title="처리 중">
        <div className="demo-row">
          <IconButton
            label="삭제"
            icon={<Trash2 />}
            isPending={busy}
            data-testid="pend"
            onPress={() => {
              setRuns((n) => n + 1)
              setBusy(true)
              setTimeout(() => setBusy(false), 1500)
            }}
          />
          <TestOut data-testid="runs">{runs}</TestOut>
          <IconButton
            label="저장"
            icon={<Pencil />}
            isPending
            pendingLabel="저장 중"
            data-testid="pend-label"
          />
        </div>
      </Section>
      <Section id="disabled" title="비활성 · 이유는 옆 글">
        <div className="demo-row">
          <IconButton
            label="삭제"
            icon={<Trash2 />}
            isDisabled
            data-testid="disabled"
            onPress={() => setCount((n) => n + 100)}
          />
          <span>확정한 주문은 삭제할 수 없습니다.</span>
        </div>
      </Section>
      <Section id="no-tip" title="툴팁 없음">
        <div className="demo-row">
          <IconButton
            label="더보기"
            icon={<Bell />}
            variant="ghost"
            tooltip={false}
            data-testid="no-tip"
          />
        </div>
      </Section>
      <Section id="long" title="긴 이름 — 오른쪽 끝">
        <div className="demo-row" style={{ justifyContent: "flex-end" }}>
          <IconButton label={KO60} icon={<Pencil />} data-testid="long" />
          <IconButton label={EN60} icon={<Bell />} />
        </div>
      </Section>
    </>
  )
}
