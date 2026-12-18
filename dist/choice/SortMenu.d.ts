import { type DomProps } from "../core/dom-props.ts";
import type { SelectOption } from "./select-base.tsx";
export type SortMenuProps = DomProps & {
    options: readonly SelectOption[];
    /** 지금 정렬 값(제어됨) — 버튼 글은 그 옵션의 이름, 맞는 옵션이 없으면 label */
    value?: string;
    defaultValue?: string;
    /** 메뉴에서 다른 정렬을 고를 때 — 같은 값을 다시 고르면 부르지 않음 */
    onChange?: (value: string) => void;
    /** 메뉴의 이름 — 기본 「정렬」 */
    label?: string;
    isDisabled?: boolean;
};
/** 정렬(명세 31) — 원본 대런 어드민 toolbar.tsx SortMenu. 버튼 글은 지금 값, 너비는 글 길이(2D) */
export declare function SortMenu({ options, value, defaultValue, onChange, label, isDisabled, ...rest }: SortMenuProps): import("react").JSX.Element;
