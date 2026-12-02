import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
/** 상품 사진은 1:1 · 4:5 가운데 하나(기초 5 — 한 화면에서 하나만). 나머지 넷은 표지 · 안내 · 배너 그림 자리(D9) */
export type PhotoRatio = "1:1" | "4:5" | "2:3" | "3:4" | "4:3" | "16:9";
export type AspectRatioProps = DomProps & {
    ratio?: PhotoRatio;
    /** card = --card-r · photo = --card-r × 0.75 · none = 0 */
    radius?: "card" | "photo" | "none";
    /** 틀 자체는 역할이 없다 — 사진(89)이 실패를 그림 하나로 읽힐 때만 img */
    role?: "img";
    children: ReactNode;
};
export declare function AspectRatio({ ratio, radius, role, children, ...rest }: AspectRatioProps): import("react").JSX.Element;
