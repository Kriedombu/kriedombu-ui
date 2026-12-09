// 견본 앱의 낭독 경계(결정 174 A) — 조각 사이에 감춘 줄바꿈 없는 공백(탐침 9번). 패키지 안쪽 SrGap은
// 공개 API가 아니어서 견본은 이것을 쓴다. 1px 감춤 칸이라 글 마디를 나누지 않고 그림이 바뀌지 않는다.
export const SrGap = () => <span className="sr-only">{"\u00a0"}</span>
