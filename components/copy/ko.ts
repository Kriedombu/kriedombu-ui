// 패키지 부품의 한국어 기본 글 — 이 파일 한 곳. 앱은 CopyProvider로 통째로 바꾼다(합니다체 · 물결 없음 · 명세 00-공통 6)
const n = (v: number) => v.toLocaleString("ko-KR")

export const ko = {
  emptyValue: "—",
  action: { cancel: "취소", save: "저장" },
  button: { pending: "처리 중" },
  link: { newTab: "(새 탭)" },
  save: { label: "찜하기", selected: "찜했습니다" },
  copy: {
    label: "복사",
    done: "복사했습니다",
    failed: "복사하지 못했습니다",
  },
  print: { label: "인쇄" },
  back: { label: "뒤로" },
  retry: { label: "다시 시도" },
  backToTop: { label: "맨 위로" },
  theme: {
    toDark: "다크 모드로 변경",
    toLight: "라이트 모드로 변경",
    system: "시스템 설정",
    light: "라이트",
    dark: "다크",
    label: "화면 모드",
    current: (v: string) => `화면 모드: ${v}`,
  },
  format: { number: n },
}

export type Copy = typeof ko
