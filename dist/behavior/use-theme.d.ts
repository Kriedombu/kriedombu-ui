import { type ReactNode } from "react";
import { type ModeChoice, type ResolvedMode, type ThemeConfig } from "./theme.ts";
/**
 * 앱의 저장 열쇠 · 주소창 색을 안에 알린다 + 모드를 늘 맞춘다(다른 탭 · 기기 설정 · 개발 모드의 다시 붙기)
 * @root 앱 루트에 한 번 — docs/getting-started.md 섹션 5(check:usage ⑪)
 */
export declare function ThemeConfigProvider({ config, children, }: {
    config: ThemeConfig;
    children: ReactNode;
}): import("react").JSX.Element;
/** 그린 뒤 다시 붙이고 바뀔 때마다 붙인다 */
export declare function ThemeSync(): null;
/**
 * <head>에 하나 — 첫 렌더 전에 모드를 정한다
 * @root 앱 루트에 한 번 — docs/getting-started.md 섹션 5(check:usage ⑪)
 */
export declare function ThemeScript({ config, nonce, }: {
    config?: ThemeConfig;
    nonce?: string;
}): import("react").JSX.Element;
/** 지금 모드 — 서버와 하이드레이션 전은 시스템 · 라이트 */
export declare function useTheme(): {
    mode: ModeChoice;
    theme: ResolvedMode;
    setMode: (mode: ModeChoice) => void;
};
