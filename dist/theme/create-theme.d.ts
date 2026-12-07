import { type Mode, type Roles } from "./generate.ts";
export type Override = string | {
    light?: string;
    dark?: string;
};
export type CreateThemeOptions = {
    /** 씨앗 색 #rrggbb */
    seed: string;
    /** 파랑 대신 진행 · 안내에 쓸 글 색 */
    info?: string;
    /** overrides.action의 짧은 이름 — 채움 단추를 먹색으로 바꾸는 앱 */
    ink?: string;
    /** 역할마다 덮을 값 */
    overrides?: Record<string, Override>;
    /** 덮은 값이 검사에 걸려도 통과시키는 이유 — 역할 이름 → 이유(결과에 남는다) */
    allow?: Record<string, string>;
};
export type Theme = {
    seed: string;
    light: Roles;
    dark: Roles;
    notes: Record<Mode, string[]>;
    problems: Record<Mode, [string, string][]>;
    allowed: Record<string, string>;
};
/** 씨앗 색 하나로 라이트 · 다크 한 벌을 만든다. 빌드 때 쓴다(화면에서 계산하지 않는다) */
export declare function createTheme(options: CreateThemeOptions): Theme;
export type CssOptions = {
    /** 한 앱에 테마를 여럿 둘 때의 이름 — data-kui-theme="이름" 안에만 건다 */
    name?: string;
    /**
     * 앱이 고른 뿌리 선택자(<html>에 맞는 겹이 하나 — `:root` · `html`로 시작, 예: `:root[data-preset="sale"]`). 주면 라이트 · 다크 값을
     * 뿌리와 그 아래 구역(`Scope mode` · 포털) 두 꼴로 낸다 — 프리셋 테마를 쪽마다 고르는 앱도 구역 모드가 그 테마의 값을 따른다(빈틈 G12-2). name과 함께 쓰지 않는다
     */
    root?: string;
    /** 역할 밖 앱 값(--이름) — 같은 블록에 모드마다 함께 낸다. 글 하나면 두 모드 같은 값 */
    extra?: Record<string, Override>;
};
/** 테마 → CSS. 라이트가 정한 역할은 다크가 모두 정한다 */
export declare function themeToCss(theme: Pick<Theme, "light" | "dark"> & Partial<Theme>, options?: CssOptions): string;
