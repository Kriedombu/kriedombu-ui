import { type DomProps } from "../core/dom-props.ts";
export type StatusKind = "success" | "warning" | "danger" | "info";
/** 상태 아이콘 세트 — 원 · 세모 없이 체크 · 느낌표 · × · i. 그림은 승인된 데모(데모.jsx:17-20). 늘 장식이다 */
export declare function StatusIcon({ kind, size, narrow, ...rest }: DomProps & {
    /** 그림 — success 체크 · warning 느낌표 · danger × · info i. 늘 장식(aria-hidden)이라 뜻은 옆 글이 알린다 */
    kind: StatusKind;
    size?: 12 | 14 | 16 | 20;
    /** 느낌표 · i의 상자를 좁힘(배지 안). 체크 · ×는 그대로 */
    narrow?: boolean;
}): import("react").JSX.Element;
