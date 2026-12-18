import type { ComponentProps, ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import { type RequiredMark } from "./field-parts.tsx";
export type FormFrameProps = DomProps & Pick<ComponentProps<"form">, "onSubmit" | "onReset" | "action" | "method" | "ref" | "autoComplete"> & {
    /** 실패 · 주의 얼럿(65) — 비면 자리를 차지하지 않는다 */
    notice?: ReactNode;
    /** 버튼 그룹 */
    actions?: ReactNode;
    requiredMark?: RequiredMark;
    children: ReactNode;
};
export declare function FormFrame({ notice, actions, requiredMark, children, onSubmit, onReset, action, method, ref, autoComplete, ...rest }: FormFrameProps): import("react").JSX.Element;
export type FormSectionProps = DomProps & {
    /** 그룹 제목 — 없으면 필드만 묶는다 */
    title?: ReactNode;
    /** 제목 아래 보조 글(문단) — 필드 위에 나온다 */
    description?: ReactNode;
    /** 한 폼에서는 하나만 — 별표(기본) 또는 「(선택)」(05 20-2) */
    requiredMark?: RequiredMark;
    headingLevel?: 2 | 3 | 4;
    children: ReactNode;
};
/** 폼의 그룹 — 필드 사이 간격과 필수 표시 방식 */
export declare function FormSection({ title, description, requiredMark, headingLevel, children, ...rest }: FormSectionProps): import("react").JSX.Element;
