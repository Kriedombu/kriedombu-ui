// 46 Timeline — 서버 컴포넌트 데모
import { Timeline, type TimelineItem } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"

const at = (d: string, t = "") => ({
  dateTime: `${d.replaceAll(".", "-")}${t ? `T${t}:00+09:00` : ""}`,
  text: t ? `${d} ${t}` : d,
})
const ORDER: TimelineItem[] = [
  { id: "1", text: "주문을 접수했습니다", at: at("2026.11.21", "09:12") },
  { id: "2", text: "입금을 확인했습니다", at: at("2026.11.21", "14:30") },
  {
    id: "3",
    text: "출고 준비로 되돌아갔습니다",
    at: at("2026.11.22", "10:05"),
    note: "담당자 정정",
  },
  { id: "4", text: "배송을 시작했습니다", at: at("2026.11.23", "08:40") },
]
const ACTIVITY: TimelineItem[] = [
  {
    id: "a",
    who: "김민지",
    text: "주문 상태를 출고 준비로 변경했습니다",
    at: at("2026.11.25", "11:20"),
  },
  {
    id: "b",
    who: " 박서준",
    text: "입금 확인을 처리했습니다",
    at: at("2026.11.24", "16:02"),
  },
  {
    id: "c",
    text: "자동 알림 메일을 보냈습니다",
    at: at("2026.11.24", "16:03"),
  },
  { id: "d", who: "", text: "이름 없는 사람의 기록", at: at("2026.11.23") },
]

export default function TimelineDemo() {
  return (
    <>
      <Section
        id="dots"
        title="점 variant — 오래된 것부터 · 되돌아간 일은 글로"
      >
        <Timeline data-testid="dots" label="주문 진행 이력" items={ORDER} />
      </Section>
      <Section id="reverse" title="최근 것부터(전달한 차례 그대로)">
        <Timeline
          data-testid="reverse"
          label="최근 이력"
          items={[...ORDER].reverse()}
        />
      </Section>
      <Section
        id="activity"
        title="활동 variant — 아바타 · 누가 무엇을 · 「누가」 없으면 점"
      >
        <h3 id="act-title" className="text-sm font-semibold">
          활동
        </h3>
        <Timeline
          data-testid="activity"
          variant="activity"
          aria-labelledby="act-title"
          items={ACTIVITY}
        />
      </Section>
      <Section id="long" title="세 줄 글 · 긴 글">
        <div className="demo-box" style={{ maxWidth: 320 }}>
          <Timeline
            data-testid="long"
            label="긴 이력"
            items={[
              { id: "x", text: `${KO60} ${KO60}`, at: at("2026.11.20") },
              { id: "y", text: EN60, at: at("2026.11.21") },
            ]}
          />
        </div>
      </Section>
      <Section id="one" title="하나 · 0개 · 100개">
        <div className="demo-col">
          <Timeline data-testid="one" label="하나" items={ORDER.slice(0, 1)} />
          <Timeline data-testid="empty" label="없음" items={[]} />
          <Timeline
            data-testid="many"
            label="백 개"
            items={Array.from({ length: 100 }, (_, i) => ({
              id: String(i),
              text: `기록 ${i + 1}`,
              at: at("2026.11.01"),
            }))}
          />
        </div>
      </Section>
    </>
  )
}
