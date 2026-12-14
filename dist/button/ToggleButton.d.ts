import type { ReactNode, Ref } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type ToggleButtonProps = DomProps & {
    isSelected?: boolean;
    defaultSelected?: boolean;
    onChange?: (isSelected: boolean) => void;
    isDisabled?: boolean;
    ref?: Ref<HTMLButtonElement>;
} & ({
    /** 글 — 상태가 바뀌어도 그대로 */
    children: ReactNode;
    startIcon?: ReactNode;
    isIconOnly?: false;
    label?: undefined;
} | {
    /** 그림 16 */
    children: ReactNode;
    startIcon?: undefined;
    isIconOnly: true;
    /** 접근 가능한 이름이자 툴팁 글 */
    label: string;
});
/** 켜짐과 꺼짐을 가진 버튼 — 이름은 켜져도 그대로, 상태는 aria-pressed(APG) */
export declare function ToggleButton({ isSelected, defaultSelected, onChange, isDisabled, children, startIcon, isIconOnly, label, ref, ...rest }: ToggleButtonProps): import("react").JSX.Element;
