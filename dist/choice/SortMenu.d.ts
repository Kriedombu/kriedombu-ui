import type { DomProps } from "../core/dom-props.ts";
import type { SelectOption } from "./select-base.tsx";
export type SortMenuProps = DomProps & {
    options: readonly SelectOption[];
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    /** 메뉴의 이름 — 기본 「정렬」 */
    label?: string;
    isDisabled?: boolean;
};
/** 정렬(명세 31) — 원본 대런 어드민 toolbar.tsx SortMenu. 단추 글은 지금 값, 폭은 글 길이(2D) */
export declare function SortMenu({ options, value, defaultValue, onChange, label, isDisabled, ...rest }: SortMenuProps): import("react").JSX.Element;
