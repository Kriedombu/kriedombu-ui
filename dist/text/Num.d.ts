import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type NumProps = DomProps & {
    /** 앱이 쉼표까지 만든 글 */
    children: ReactNode;
    /** 표의 열쇠 값만 600 */
    isStrong?: boolean;
};
export declare function Num({ children, isStrong, ...rest }: NumProps): import("react").JSX.Element;
export type EmptyValueProps = DomProps & {
    /** 읽는 글 — 기본 empty.value. 뜻이 있는 빈 값(없음 · 해당 없음)은 이 컴포넌트 대신 그 글을 적는다 */
    label?: string;
};
export declare function EmptyValue({ label, ...rest }: EmptyValueProps): import("react").JSX.Element;
