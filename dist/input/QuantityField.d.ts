import { type ReactNode } from "react";
import type { DomProps } from "../core/dom-props.ts";
export type QuantityFieldProps = DomProps & {
    /** 접근 가능한 이름 — 없으면 itemName으로 만든다(둘 가운데 하나는 필수) */
    label?: string;
    /** 상품 이름 — −/+의 이름에도 쓴다 */
    itemName?: string;
    /** 라벨을 보인다 */
    showLabel?: boolean;
    /** 빈 필드는 NaN */
    value?: number;
    defaultValue?: number;
    /** 0보다 큰 수만 알린다 */
    onChange?: (v: number) => void;
    /** 필드를 비우고 떠났을 때 — 앞 값은 복원하고 돌려준 글을 보인다(had = 앞 값이 있었는지) */
    onEmpty?: (had: boolean) => string | null;
    /** 최소 주문 수량 · 최대 · 주문 단위 */
    minValue?: number;
    maxValue?: number;
    step?: number;
    isDisabled?: boolean;
    isReadOnly?: boolean;
    /** 저장 중 — 모양은 그대로, 값은 바뀌지 않는다 */
    isPending?: boolean;
    isRequired?: boolean;
    isInvalid?: boolean;
    /** 오류 글 — 필드 아래에 나오고, 주면 isInvalid 없이도 오류 상태. hint는 그 아래 그대로 */
    errorMessage?: ReactNode;
    fullWidth?: boolean;
    /** 아래 안내 — true면 「최소 n묶음 · n묶음 단위」 */
    hint?: ReactNode;
    /** 빈 필드의 안내 글 — 기본 「수량」 */
    placeholder?: string;
    name?: string;
    form?: string;
};
/** 최소값에서 단위만큼씩 — 가까운 쪽(같으면 위) · 위로 · 아래로 */
export declare function fitQuantity(v: number, { min, max, step }: {
    min: number;
    max?: number;
    step: number;
}, to?: "near" | "up" | "down"): number;
export declare function QuantityField({ label, itemName, showLabel, value: controlled, defaultValue, onChange, onEmpty, minValue, maxValue, step, isDisabled, isReadOnly, isPending, isRequired, isInvalid: invalidProp, errorMessage, fullWidth, hint, placeholder, name, form, id, ...rest }: QuantityFieldProps): import("react").JSX.Element;
