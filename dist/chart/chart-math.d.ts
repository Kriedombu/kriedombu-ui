/** 값 — 음수 · NaN은 개발 때 던지고 운영에서는 0(05 40-32) */
export declare function cleanValue(v: number, where: string): number;
/** 눈금 — 칸 크기는 max/count 이상인 1 · 2 · 2.5 · 5 × 10ⁿ 가운데 가장 작은 것, 칸 수는 max를 덮을 만큼 */
export declare function niceTicks(max: number, count?: number, integer?: boolean): number[];
/** 위만 둥근 막대(바닥은 각지게) */
export declare function barPath(x: number, y: number, w: number, h: number, r: number): string;
/** monotone 곡선 — Fritsch–Carlson(d3 curveMonotoneX) */
export declare function monotone(p: [number, number][]): string;
/** 고리 조각 — 위(12시)에서 시계 방향. 한 바퀴면 끊김 없는 고리 */
export declare function arc(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number): string;
/** 글꼴이 바뀌면(늦게 온 글꼴) 측정한 너비를 버린다 */
export declare const forgetTextWidths: () => void;
/** 글 너비(px) — 숨은 span으로 측정한다(캔버스는 고정폭 숫자 tabular-nums를 모른다). 서버에서는 한글 1em · 그 밖 0.64em으로 어림 */
export declare function textWidth(text: string, size: number, family: string): number;
/** 기본 값 텍스트 — 쉼표 */
export declare const comma: (v: number) => string;
