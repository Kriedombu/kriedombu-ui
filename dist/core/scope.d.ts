import { type ReactNode } from "react";
export type Density = "compact" | "regular" | "roomy";
export type Radius = "base" | "up";
export type ThemeMode = "light" | "dark";
export type ScopeValue = {
    density?: Density;
    radius?: Radius;
    /** 구역만 다크 · 라이트로 감쌀 때 — 그 앱 테마의 값을 따르고(겹치면 가장 가까운 mode) 바탕은 칠하지 않는다. 짙은 판은 반전 판 역할(--inverse …) */
    mode?: ThemeMode;
    /** 한 앱에 테마가 여럿일 때의 이름 */
    theme?: string;
};
export declare const scopeAttrs: (v: ScopeValue) => {
    "data-density": Density | undefined;
    "data-radius": Radius | undefined;
    "data-theme": ThemeMode | undefined;
    "data-kui-theme": string | undefined;
};
export declare function useScope(): ScopeValue;
/** 포털 뿌리에 적을 속성 */
export declare function useScopeAttrs(): {
    "data-density": Density | undefined;
    "data-radius": Radius | undefined;
    "data-theme": ThemeMode | undefined;
    "data-kui-theme": string | undefined;
};
export type ScopeProps = ScopeValue & {
    children: ReactNode;
};
/** 구역 — 안의 부품과 거기서 연 창이 이 값을 쓴다. 자리를 차지하지 않는다 */
export declare function Scope({ children, ...value }: ScopeProps): import("react").JSX.Element;
