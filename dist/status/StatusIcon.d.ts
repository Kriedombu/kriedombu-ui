import { type DomProps } from "../core/dom-props.ts";
export type StatusKind = "success" | "warning" | "danger" | "info";
/** 상태 아이콘 한 벌 — 원 · 세모 없이 체크 · 느낌표 · × · i(판정 2H). 그림은 승인된 견본(견본.jsx:17-20). 늘 장식이다 */
export declare function StatusIcon({ kind, size, narrow, ...rest }: DomProps & {
    kind: StatusKind;
    size?: 12 | 14 | 16 | 20;
    /** 느낌표 · i의 상자를 좁힘(배지 안 — W2 판정 3). 체크 · ×는 그대로 */
    narrow?: boolean;
}): import("react").JSX.Element;
