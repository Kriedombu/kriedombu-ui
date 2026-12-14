import { type ReactNode } from "react";
import { type ChoiceFieldProps } from "./choice-field.ts";
export type ChoiceCardOption = {
    value: string;
    title: ReactNode;
    description?: ReactNode;
    /** 20 × 20, 장식 */
    icon?: ReactNode;
    isDisabled?: boolean;
    /** 못 고르는 이유 — 있으면 흐리지 않고 포커스를 받아 읽힌다 */
    disabledReason?: ReactNode;
};
type Common = ChoiceFieldProps & {
    options: readonly ChoiceCardOption[];
    /** 한 행에 놓을 카드 수 — "auto"(기본 · 카드 최소 240 · 들어가는 만큼) · 1(늘 하나) · 2(놓인 영역 640 이상에서 둘 · 좁으면 하나 — RadioGroup · Checkbox와 같음) */
    columns?: 1 | 2 | "auto";
};
export type ChoiceCardProps = Common & ({
    type?: "single";
    value?: string | null;
    defaultValue?: string | null;
    onChange?: (value: string | null) => void;
} | {
    type: "multiple";
    value?: readonly string[];
    defaultValue?: readonly string[];
    onChange?: (value: string[]) => void;
});
export declare function ChoiceCard(props: ChoiceCardProps): import("react").JSX.Element;
export {};
