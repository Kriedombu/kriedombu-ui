// 117 ValueCompare — 데모
import { ValueCompare, type CompareItem } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"

const CONFLICT: CompareItem[] = [
  {
    id: "price",
    label: "가격",
    left: "12,000원",
    right: "14,500원",
    state: "different",
  },
  { id: "stock", label: "재고", left: "30", right: "28", state: "different" },
  {
    id: "desc",
    label: "설명",
    left: null,
    right: "이중골 골판지",
    state: "onlyRight",
  },
  {
    id: "memo",
    label: "메모",
    left: "택배 전용",
    right: "",
    state: "onlyLeft",
  },
  {
    id: "name",
    label: "이름",
    left: "택배 박스 A-12",
    right: "택배 박스 A-12",
    state: "same",
  },
]

export default function ValueCompareDemo() {
  return (
    <>
      <Section id="conflict" title="동시 수정 충돌 — 내 입력 · 저장된 값">
        <ValueCompare
          data-testid="conflict"
          label="변경 충돌 비교"
          leftLabel="내 입력"
          rightLabel="저장된 값"
          items={CONFLICT}
        />
      </Section>
      <Section
        id="docs"
        title="두 서류 대조 — 둘 다 굵게 · 같은 글인데 앱이 다름으로"
      >
        <ValueCompare
          data-testid="docs"
          label="서류 대조"
          leftLabel="견적서"
          rightLabel="거래명세서"
          emphasize="both"
          items={[
            {
              id: "qty",
              label: "수량",
              left: "1,100",
              right: "1,000",
              state: "different",
            },
            {
              id: "same-text",
              label: "단가",
              left: "0.85",
              right: "0.85",
              state: "different",
            },
          ]}
        />
      </Section>
      <Section id="hide-same" title="같은 항목 숨김 · 모두 같으면 빈 글">
        <ValueCompare
          data-testid="hide-same"
          label="다른 것만"
          leftLabel="내 입력"
          rightLabel="저장된 값"
          showSame={false}
          items={CONFLICT}
        />
        <ValueCompare
          data-testid="all-same"
          label="모두 같음"
          leftLabel="내 입력"
          rightLabel="저장된 값"
          showSame={false}
          items={CONFLICT.slice(4)}
        />
      </Section>
      <Section id="same-only" title="같음만 · 다름만 — 비교 열 너비가 같음">
        <ValueCompare
          data-testid="same-only"
          label="같음만"
          leftLabel="왼쪽"
          rightLabel="오른쪽"
          items={CONFLICT.slice(4)}
        />
        <ValueCompare
          data-testid="diff-only"
          label="다름만"
          leftLabel="왼쪽"
          rightLabel="오른쪽"
          items={CONFLICT.slice(0, 1)}
        />
      </Section>
      <Section id="long" title="긴 값 · 큰 금액 · 50행">
        <ValueCompare
          data-testid="long"
          label="긴 값"
          leftLabel="내 입력"
          rightLabel="저장된 값"
          items={[
            {
              id: "a",
              label: "상호",
              left: KO60,
              right: EN60,
              state: "different",
            },
            {
              id: "b",
              label: "금액",
              left: "120,000,000,000원",
              right: "120,000,000,000원",
              state: "same",
            },
            ...Array.from({ length: 48 }, (_, i) => ({
              id: `r${i}`,
              label: `항목 ${i + 1}`,
              left: String(i),
              right: String(i),
              state: "same" as const,
            })),
          ]}
        />
      </Section>
      <Section
        id="narrow-list"
        title="좁은 칸(부모 480 아래) — 항목마다 이름 · 두 값 · 같음/다름 글(기본 narrow list)"
        note="드로어 패널 너비 384 · 480부터는 표"
      >
        <div className="demo-box" style={{ maxWidth: 384 }}>
          <ValueCompare
            data-testid="drawer"
            label="드로어 안 비교"
            leftLabel="내 입력"
            rightLabel="저장된 값"
            items={CONFLICT}
          />
        </div>
        <div className="demo-box" style={{ maxWidth: 480 }}>
          <ValueCompare
            data-testid="at480"
            label="480 비교"
            leftLabel="내 입력"
            rightLabel="저장된 값"
            items={CONFLICT}
          />
        </div>
      </Section>
      <Section
        id="narrow"
        title="부모 360 · narrow scroll — 늘 표 · 표 안에서 스크롤"
      >
        <div className="demo-box" style={{ maxWidth: 360 }}>
          <ValueCompare
            data-testid="narrow"
            narrow="scroll"
            label="좁은 비교"
            leftLabel="내 입력"
            rightLabel="저장된 값"
            items={CONFLICT}
          />
        </div>
      </Section>
    </>
  )
}
