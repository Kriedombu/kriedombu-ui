import { fieldState } from "../input/field-parts.js";
/** 컴포넌트마다의 속성에서 필드의 공통을 떼어 낸다 */
export function splitField(props) {
    const { label, description, errorMessage, warningMessage, isRequired, isOptional, hideRequiredMark, isInvalid, isDisabled, isReadOnly, isPending, name, form, autoComplete, isLabelHidden, ...rest } = props;
    return {
        rest,
        label,
        labelProps: {
            label,
            isRequired,
            isOptional,
            hideRequiredMark,
            isHidden: isLabelHidden,
        },
        noteProps: {
            description,
            errorMessage,
            warningMessage,
            isInvalid,
            isDisabled,
        },
        state: fieldState({
            errorMessage,
            warningMessage,
            isRequired,
            isInvalid,
            isReadOnly,
            isDisabled,
            // 저장 중은 겉모습을 바꾸지 않는다(05 20-3) — 읽기 전용과 겹치면 읽기 전용 모양
            isPending: isPending && !isReadOnly,
        }),
        isInvalid: Boolean(isInvalid || errorMessage),
        isDisabled,
        isReadOnly,
        isPending,
        /** 키와 press를 막는 것 — 읽기 전용이거나 저장 중 */
        isLocked: Boolean(isReadOnly || isPending),
        isRequired,
        name,
        form,
        autoComplete,
    };
}
