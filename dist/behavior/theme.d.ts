export type ModeChoice = "system" | "light" | "dark";
export type ResolvedMode = "light" | "dark";
export type ThemeConfig = {
    /** 앱마다 다른 저장 열쇠 */
    storageKey: string;
    /** 주소창 색 — 앱의 라이트 · 다크 바탕 */
    colors: {
        light: string;
        dark: string;
    };
};
export declare function readMode({ storageKey }: ThemeConfig): ModeChoice;
export declare function resolveMode(mode: ModeChoice): ResolvedMode;
/** <html>에 모드를 붙인다(첫 렌더 스크립트와 같은 일) */
export declare function applyMode(config: ThemeConfig, mode?: ModeChoice): void;
/** 모드를 고른다 — 저장(시스템은 지움) · 바로 붙임 · 같은 탭에 알림. 저장이 막히면 이 탭에서만 */
export declare function chooseMode(config: ThemeConfig, mode: ModeChoice): void;
/** 이 탭 · 다른 탭 · 기기 설정이 바뀔 때 */
export declare function subscribeMode(config: ThemeConfig, onChange: () => void): () => void;
/** head 인라인 스크립트의 글 — 그리기 전에 홀로 돈다. CSP에는 이 글의 해시를 넣는다 */
export declare function createThemeScript({ storageKey, colors }: ThemeConfig): string;
