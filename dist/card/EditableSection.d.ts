import { type ReactNode } from "react";
import { type SaveErrors, type SaveResult } from "../behavior/use-save.ts";
import { type DomProps } from "../core/dom-props.ts";
import type { HeadingLevel } from "./Panel.tsx";
/** 그룹 — 지금 고치는 섹션 하나를 기억한다(나머지 「수정」은 잠김) */
export declare function EditableSections({ defaultEditing, children, }: {
    defaultEditing?: string | null;
    children: ReactNode;
}): import("react").JSX.Element;
export type EditResult = SaveResult;
export type EditFormState = {
    errors: SaveErrors;
    isPending: boolean;
};
export type EditableSectionProps = DomProps & {
    /** 그룹 안의 이름 */
    id: string;
    /** 섹션 제목 — 제목(headingLevel, 기본 h3)이자 섹션 이름. 「수정」 버튼 · 수정 폼의 이름 「{title} 수정」에도 쓴다 */
    title: string;
    headingLevel?: HeadingLevel;
    /** 보기와 수정 모두 보임 */
    description?: ReactNode;
    /** 보기(44 · 1D 꼴) */
    view: ReactNode;
    /** 입력 칸들 — 함수면 필드 오류와 저장 중을 받는다 */
    form: ReactNode | ((state: EditFormState) => ReactNode);
    /** 필드 값(글)과 한 시도 한 키(104) — `{ok}` · `{ok:true, warning}` · `{ok:false, problem}` · `{ok:false, errors}` */
    onSubmit: (values: Record<string, string>, ctx: {
        form: HTMLFormElement;
        key: string;
    }) => Promise<EditResult>;
    /** 조절할 때 */
    isEditing?: boolean;
    onEditingChange?: (editing: boolean) => void;
    saveLabel?: string;
    /** 성공 토스트의 글 — 앱 */
    doneMessage?: string;
    /** 성공 뒤 값을 다시 받기(앱) */
    onSaved?: () => void;
    /** 서버가 준 필드 오류 — 있으면 열린 채 시작하고 첫 오류 필드에 포커스(05 40-14) */
    defaultErrors?: SaveErrors;
};
export declare function EditableSection({ id, title, headingLevel, description, view, form, onSubmit, isEditing: own, onEditingChange, saveLabel, doneMessage, onSaved, defaultErrors, ...rest }: EditableSectionProps): import("react").JSX.Element;
/** 비밀번호 섹션의 보기 — 가린 글 한 줄 */
export declare function HiddenValue(): import("react").JSX.Element;
