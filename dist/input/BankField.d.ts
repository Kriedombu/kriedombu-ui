import { type DomProps } from "../core/dom-props.ts";
/** 고르는 값 「기타(직접 입력)」 */
export declare const BANK_OTHER = "__other";
/** 고른 은행(없으면 null · 기타면 BANK_OTHER)과 기타의 이름 글 */
export type BankValue = {
    bank: string | null;
    other: string;
};
export type BankFieldProps = DomProps & {
    /** 은행 목록(앱의 설정) */
    banks: readonly string[];
    value?: BankValue;
    defaultValue?: BankValue;
    /** 은행을 고르거나 기타 이름을 칠 때 — 둘을 함께 담은 새 값 */
    onChange?: (value: BankValue) => void;
    /** 기타 이름의 길이 상한(앱 — 대런 계약은 30자에서 접두어를 뺀 26) */
    otherMaxLength?: number;
    /** 필드마다의 오류 — 한 번에 하나만 보인다(기타면 이름 쪽) */
    errors?: {
        bank?: string;
        other?: string;
    };
    /** 기본 「은행」 */
    label?: string;
    isRequired?: boolean;
    /** 고르기 필드의 폼 이름 — 이름 필드는 {name}Other */
    name?: string;
    form?: string;
    isDisabled?: boolean;
    /** 31을 따른다(react-aria Select에는 읽기 전용이 없어 31이 막는다) */
    isReadOnly?: boolean;
    isPending?: boolean;
};
export declare function BankField({ banks, value, defaultValue, onChange, otherMaxLength, errors, label, isRequired, name, form, isDisabled, isReadOnly, isPending, ...rest }: BankFieldProps): import("react").JSX.Element;
