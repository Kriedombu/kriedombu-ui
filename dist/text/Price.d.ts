import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type PriceProps = DomProps & {
    /** 금액 글(「14,500원」) — 품절 · 손님 글도 앱이 여기에 */
    value: ReactNode;
    /** 금액 위 라벨(보조 텍스트 — 강조색 아님, 11A) */
    label?: ReactNode;
    /** 묶음 · 부가세 글 */
    note?: ReactNode;
    /** md 카드 · lg 상세 */
    size?: "md" | "lg";
    /** 보조를 늘 다음 줄에 — 카드끼리 값 줄이 맞는다 */
    isStacked?: boolean;
};
export declare function Price({ value, label, note, size, isStacked, ...rest }: PriceProps): import("react").JSX.Element;
