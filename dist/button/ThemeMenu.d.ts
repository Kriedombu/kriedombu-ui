import type { ModeChoice } from "../behavior/theme.ts";
import { type DomProps } from "../core/dom-props.ts";
import { type ModeProps } from "./use-mode.ts";
export type ThemeMenuProps = DomProps & ModeProps & {
    variant?: "ghost" | "outline";
    /** 보일 항목 */
    modes?: readonly ModeChoice[];
};
/** 시스템 설정 · 라이트 · 다크 — 하나를 선택하는 메뉴. 버튼 그림은 <html data-theme-mode>로 정해 첫 렌더부터 맞다 */
export declare function ThemeMenu({ variant, modes, mode: given, onModeChange, ...rest }: ThemeMenuProps): import("react").JSX.Element;
