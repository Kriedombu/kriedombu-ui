import { type DomProps } from "../core/dom-props.ts";
import { type ModeProps } from "./use-mode.ts";
export type ThemeToggleProps = DomProps & ModeProps & {
    /** text 글 버튼 · icon 그림만 · row 드로어와 메뉴의 한 항목 */
    variant?: "text" | "icon" | "row";
};
/** 라이트 ↔ 다크. 시스템으로 돌아가는 길은 ThemeMenu에 */
export declare function ThemeToggle({ variant, mode, onModeChange, ...rest }: ThemeToggleProps): import("react").JSX.Element;
