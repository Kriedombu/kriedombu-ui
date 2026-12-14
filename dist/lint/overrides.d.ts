export type OverrideFinding = {
    kind: string;
    file: string;
    line: number;
    text: string;
};
export type OverrideData = {
    /** 컴포넌트 슬롯 이름(data-slot) */
    slots: ReadonlySet<string>;
    /** HeroUI 클래스 이름(@heroui/styles CSS에서) */
    hero: ReadonlySet<string>;
    /** 색 역할 이름(--없이) */
    roles: ReadonlySet<string>;
};
/** 그 줄 또는 윗줄에 이유 있는 `kui-allow 규칙` 억제가 있는가 */
export declare function escaped(lines: readonly string[], line: number, rule: string): boolean;
/** 파일 세트 → 오버라이드 찾은 것 · 억제한 것 · 모양 없는 컴포넌트 사용 수 */
export declare function findOverrides(files: readonly {
    file: string;
    text: string;
}[], data: OverrideData): {
    bad: OverrideFinding[];
    allowed: OverrideFinding[];
    plain: Record<string, number>;
};
