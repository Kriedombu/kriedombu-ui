// 얼럿 · 상태의 타입 — 받지 않는 것을 주면 tsc가 멈춘다(tsc --noEmit이 이 파일도 본다)
import {
  Alert,
  EmptyState,
  Mark,
  ReloadButton,
  type CommandResult,
} from "kriedombu-ui"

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
  // @ts-expect-error 모양을 오버라이드하는 길을 열지 않는다
  <Alert key="3" title="알림" className="x" />,
  // @ts-expect-error 닫기 버튼이 없다(규칙 18)
  <Alert key="4" title="알림" onClose={() => {}} />,
]

// 명령 결과의 화면 새로고침(결정 161 G11) — 켬/끔만 · 글 · 하는 일은 시스템 · 다시 시도와 하나만
export const results: CommandResult[] = [
  { kind: "error", reload: true },
  { kind: "error", retry: () => {} },
  { kind: "error", action: <i /> },
  // @ts-expect-error 다시 시도와 화면 새로고침은 함께 두지 않는다(G11-6)
  { kind: "error", reload: true, retry: () => {} },
  // @ts-expect-error reload는 켬만 받는다 — 끄려면 적지 않는다
  { kind: "error", reload: false },
]
export const reloads = [
  <ReloadButton key="1" size="sm" />,
  // @ts-expect-error 글은 시스템이 정한다(G11-4)
  <ReloadButton key="2" label="새로고침" />,
  // @ts-expect-error 하는 일은 문서째 다시 열기 하나(G11-2)
  <ReloadButton key="3" onPress={() => {}} />,
  // @ts-expect-error 테두리 variant 하나(G11-5)
  <ReloadButton key="4" variant="primary" />,
]
