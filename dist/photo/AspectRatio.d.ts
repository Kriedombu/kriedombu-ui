import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type PhotoRatio = "1:1" | "4:5";
export type AspectRatioProps = DomProps & {
    ratio?: PhotoRatio;
    /** card = --card-r · photo = --card-r × 0.75 · none = 0 */
    radius?: "card" | "photo" | "none";
    /** 틀 자체는 역할이 없다 — 사진(89)이 실패를 그림 하나로 읽힐 때만 img */
    role?: "img";
    children: ReactNode;
};
export declare function AspectRatio({ ratio, radius, role, children, ...rest }: AspectRatioProps): import("react").JSX.Element;
