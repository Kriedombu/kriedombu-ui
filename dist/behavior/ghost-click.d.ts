/**
 * 고스트 클릭 막기를 켠다 — 문서에 하나(여럿이 불러도 하나 · 마지막이 끄면 꺼짐). 돌려준 함수로 끈다.
 * AriaRouter(NextRouter)가 레이아웃 효과에서 부른다 — 다른 전역 누름 듣개(떠날 때 안내 · 초점 되돌리기)보다 먼저 듣게
 */
export declare function guardGhostClicks(): () => void;
