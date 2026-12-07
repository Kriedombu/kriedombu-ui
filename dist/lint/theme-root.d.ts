export type ThemeRootFinding = {
    file: string;
    line: number;
    text: string;
};
/** 파일 묶음 → 뿌리에만 묶인 테마 블록 · 탈출로 넘긴 것 */
export declare function findRootThemeBlocks(files: readonly {
    file: string;
    text: string;
}[], roles: ReadonlySet<string>): {
    bad: ThemeRootFinding[];
    allowed: ThemeRootFinding[];
};
