import type { ReactNode } from "react";
import type { DomProps } from "../core/dom-props.ts";
import { type FieldCommonProps } from "../input/field-parts.tsx";
/** 보기 하나 — 낱말이 아니라 값과 글을 나눈다 */
export type ChoiceOption = {
    value: string;
    label: ReactNode;
    /** 글 아래 도움말 */
    help?: ReactNode;
    isDisabled?: boolean;
};
export type ChoiceFieldProps = DomProps & FieldCommonProps & {
    /** 라벨을 숨긴다 — 이름은 남는다 */
    isLabelHidden?: boolean;
};
/** 컴포넌트마다의 속성에서 필드의 공통을 떼어 낸다 */
export declare function splitField(props: ChoiceFieldProps): {
    rest: {
        [x: `data-${string}`]: string | number | boolean | undefined;
        [x: `aria-${string}`]: string | number | boolean | undefined;
        id?: string;
        "aria-label"?: string;
    };
    label: ReactNode;
    labelProps: {
        label: ReactNode;
        isRequired: boolean | undefined;
        isOptional: boolean | undefined;
        hideRequiredMark: boolean | undefined;
        isHidden: boolean | undefined;
    };
    noteProps: {
        description: ReactNode;
        errorMessage: ReactNode;
        warningMessage: ReactNode;
        isInvalid: boolean | undefined;
        isDisabled: boolean | undefined;
    };
    state: {
        "data-invalid": true | undefined;
        "data-warning": true | undefined;
        "data-readonly": true | undefined;
        "data-disabled": true | undefined;
        "data-required": true | undefined;
        "data-pending-field": true | undefined;
    };
    isInvalid: boolean;
    isDisabled: boolean | undefined;
    isReadOnly: boolean | undefined;
    isPending: boolean | undefined;
    /** 키와 press를 막는 것 — 읽기 전용이거나 저장 중 */
    isLocked: boolean;
    isRequired: boolean | undefined;
    name: string | undefined;
    form: string | undefined;
    autoComplete: string | undefined;
};
