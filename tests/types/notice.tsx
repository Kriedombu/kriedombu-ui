// 알림 · 상태의 타입 — 받지 않는 것을 주면 tsc가 멈춘다(tsc --noEmit이 이 파일도 본다)
import { Alert, EmptyState, Mark } from "kriedombu-ui"

export const ok = [
  <EmptyState key="1" title="없습니다" level={3} />,
  <Mark key="2" isOn />,
  <Alert key="3" title="알림" live="status" />,
]
export const bad = [
  // @ts-expect-error 빈 화면은 아이콘을 받지 않는다(6B)
  <EmptyState key="1" title="없습니다" icon={null} />,
  // @ts-expect-error 됨 · 안 됨의 아이콘은 체크와 ×로 고정
  <Mark key="2" isOn icon={null} />,
  // @ts-expect-error 모양을 덮는 길을 열지 않는다
  <Alert key="3" title="알림" className="x" />,
  // @ts-expect-error 닫기 단추가 없다(규칙 18)
  <Alert key="4" title="알림" onClose={() => {}} />,
]
