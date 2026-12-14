export type ThemeRootFinding = {
    file: string;
    line: number;
    text: string;
};
/** 파일 세트 → 루트에만 묶인 테마 블록 · 억제한 것 */
export declare function findRootThemeBlocks(files: readonly {
    file: string;
    text: string;
}[], roles: ReadonlySet<string>): {
    bad: ThemeRootFinding[];
    allowed: ThemeRootFinding[];
};
