export type Mode = "light" | "dark";
/** 규칙 이름 — 테스트가 하나씩 꺼서 검사가 걸리는지 본다 */
export type Rule = "R2" | "R3" | "R6" | "R7" | "R8" | "R10" | "R12" | "R13";
export type Roles = Record<string, string>;
export type Generated = {
    roles: Roles;
    /** 걸린 규칙 */
    notes: string[];
    /** 검사한 어색한 곳 — [종류, 무엇] */
    problems: [string, string][];
};
export declare function generate(seed0: string, mode: Mode, off?: Set<Rule>): Generated;
/** 역할 한 세트를 검사해 어색한 곳을 모은다 — 뽑은 테마 · 오버라이드한 테마 · 프리셋 테마가 같은 검사를 거친다 */
export declare function measure(R: Roles, mode: Mode, ctx?: {
    gray: boolean;
    sH: number;
    seed: string;
}): [string, string][];
/** 테스트와 데모에 쓰는 시드 15종(팔레트 판정 화면과 같다) */
export declare const SEEDS: [string, string][];
