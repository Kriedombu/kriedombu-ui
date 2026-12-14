/**
 * 고스트 클릭 막기를 켠다 — 문서에 하나(여럿이 호출해도 하나 · 마지막이 끄면 꺼짐). 돌려준 함수로 끈다.
 * AriaRouter(NextRouter)가 레이아웃 효과에서 호출한다 — 다른 전역 클릭 듣개(이탈 확인 · 포커스 되돌리기)보다 먼저 듣게
 */
export declare function guardGhostClicks(): () => void;
