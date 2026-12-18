import { type ReactNode } from "react";
export type RequiredMark = "asterisk" | "optional";
/** FormSection이 준다 — 한 폼에서는 별표나 「(선택)」 하나만 */
export declare const RequiredMarkProvider: import("react").Provider<RequiredMark>;
export declare const useRequiredMark: () => RequiredMark;
/** 필드 너비 — 부모의 1/1 · 1/2 · 1/4(명세 20 0-1). 필드 사이 틈(--kui-k)을 넣고 계산해 1/2 둘 · 1/4 넷이 한 줄에 맞는다 */
export type FieldWidth = "full" | "half" | "quarter";
export type FieldWidthProps = {
    /** full 1/1(기본) · half 1/2 · quarter 1/4 — 부모 안쪽 너비 기준. 부모가 400 아래면 1/1. 폼 필드 그룹(FormFrame · FormSection · EditableSection 필드 슬롯) 안에서는 이어진 필드가 한 줄에 나란히 */
    width?: FieldWidth;
};
export type FieldCommonProps = {
    label?: ReactNode;
    "aria-label"?: string;
    /** 도움말 — 필드 아래 글 자리. 오류 · 주의 글이 있으면 그 글이 대신 나온다 */
    description?: ReactNode;
    /** 오류 글 — 도움말 자리에 나오고, 주면 isInvalid 없이도 필드가 오류 상태. 주의 · 도움말보다 먼저 */
    errorMessage?: ReactNode;
    /** 주의 글 — 오류가 없을 때만 도움말 자리에 경고 아이콘과 나온다. 필드는 오류 상태가 되지 않음 */
    warningMessage?: ReactNode;
    isRequired?: boolean;
    isOptional?: boolean;
    hideRequiredMark?: boolean;
    isInvalid?: boolean;
    isDisabled?: boolean;
    isReadOnly?: boolean;
    /** 저장 중 — 겉모습은 그대로, 키만 막는다(05 20-3) */
    isPending?: boolean;
    name?: string;
    form?: string;
    autoComplete?: string;
};
/** 개발 때 — 이름이 없거나 필수와 선택을 함께 주면 던진다 */
export declare function assertField(p: FieldCommonProps, what: string): void;
/** 오류인가 — 오류가 주의를 이긴다(0-3의 2) */
export declare const isFieldInvalid: (p: Pick<FieldCommonProps, "isInvalid" | "errorMessage">) => boolean;
/** 루트에 적는 상태 — 테스트와 CSS가 본다. 저장 중(data-pending-field)은 읽기 전용 모양으로 그리지 않는다 */
export declare const fieldState: (p: FieldCommonProps) => {
    "data-invalid": true | undefined;
    "data-warning": true | undefined;
    "data-readonly": true | undefined;
    "data-disabled": true | undefined;
    "data-required": true | undefined;
    "data-pending-field": true | undefined;
};
/** 라벨 뒤에 읽기만 하는 글 — 버튼 · 그룹 역할처럼 aria-required · aria-readonly를 못 쓰거나 스크린 리더가 말하지 않는 자리.
 *  NVDA는 편집창 · 체크박스 · 스위치 밖 역할(라디오 그룹 · 날짜 · 시각 세그먼트 · 버튼)의 읽기 전용을 말하지 않는다 */
export declare function SaidLabel({ children, said, }: {
    children: ReactNode;
    said: string;
}): import("react").JSX.Element;
/** 라벨 없이 aria-label만 준 필드 — SaidLabel과 같은 말을 이름 끝에(05 정-18) */
export declare const saidName: (aria: unknown, said?: string | false | null) => {
    "aria-label": string;
} | {
    "aria-label"?: undefined;
};
/** 라벨 — 별표는 보이기만 하고 읽지 않는다 */
export declare function FieldLabel({ label, said, isRequired, isOptional, hideRequiredMark, isHidden, htmlFor, id, }: Pick<FieldCommonProps, "label" | "isRequired" | "isOptional" | "hideRequiredMark"> & {
    isHidden?: boolean;
    /** 이름 뒤에 읽기만 하는 글(SaidLabel) — 읽기 전용 · 필수 · 오류를 스크린 리더가 말하지 않는 역할 */
    said?: string | false | null;
    /** 컨텍스트가 잇지 않는 필드(인증번호) */
    htmlFor?: string;
    id?: string;
}): import("react").JSX.Element | null;
/** 아래 글 한 위치 — 오류 → 주의 → 도움말. 오른쪽에 글자 수.
 *  id를 주면 그 id의 글로 그린다(필드가 aria-describedby에 직접 잇는 패턴 — react-aria는 글이 나중에 생기면 설명에 잇지 않는다).
 *  id가 없으면 HeroUI의 Description · FieldError(컨텍스트가 잇는다) */
export declare function FieldNote({ id, description, errorMessage, warningMessage, isInvalid, isHidden, isDisabled, count, inset, }: Pick<FieldCommonProps, "description" | "errorMessage" | "warningMessage" | "isInvalid" | "isDisabled"> & {
    id?: string;
    count?: ReactNode;
    /** 자리만 지킨다(글자 수 넘침 — 도움말을 숨기되 높이는 그대로) */
    isHidden?: boolean;
    /** 필드 안 글자와 시작을 맞춘다 — 체크 · 라디오 · 파일 버튼은 false */
    inset?: boolean;
}): import("react").JSX.Element | null;
/** 오류 글 안의 링크 그룹 — 링크끼리 줄을 나누지 않는다(13r-2) */
export declare function FieldLinks({ children }: {
    children: ReactNode;
}): import("react").JSX.Element;
