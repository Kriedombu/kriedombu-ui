import type { ReactNode, RefObject } from "react";
import { type DomProps } from "../core/dom-props.ts";
import { type PhotoRatio } from "./AspectRatio.tsx";
import { type PhotoLoad, type PhotoState } from "./use-photo.ts";
export type PhotoFit = "contain" | "cover";
export type PhotoProps = DomProps & {
    /** 없으면 자리표시 */
    src?: string | null;
    /** ""면 장식 */
    alt: string;
    ratio?: PhotoRatio;
    fit?: PhotoFit;
    /** 앱의 분류 그림 — 기본은 상자 */
    fallbackIcon?: ReactNode;
    /** 자리표시 아래 글(「이미지 준비 중」) */
    fallbackText?: string;
    /** 첫 줄만 eager */
    loading?: "lazy" | "eager";
    /** 가장 큰 첫 그림만 — fetchPriority=high + eager */
    isPriority?: boolean;
};
type FillProps = {
    src?: string | null;
    alt: string;
    fit?: PhotoFit;
    fallbackIcon?: ReactNode;
    fallbackText?: string;
    loading?: "lazy" | "eager";
    isPriority?: boolean;
    load: PhotoLoad;
    imgRef: RefObject<HTMLImageElement | null>;
};
/** 틀 안을 채우는 것 — img 또는 자리표시(넘김 · 관리가 같이 쓴다) */
export declare function PhotoFill({ alt, fit, fallbackIcon, fallbackText, loading, isPriority, load, imgRef, }: FillProps): import("react").JSX.Element;
/** 틀의 접근성 — 장식은 숨기고, 실패는 「{alt} — 불러오지 못했습니다」 그림 하나 */
export declare function photoA11y(state: PhotoState, alt: string, failed: (alt: string) => string): {
    "aria-hidden": true;
    role?: undefined;
    "aria-label"?: undefined;
} | {
    role: "img";
    "aria-label": string;
    "aria-hidden"?: undefined;
} | {
    "aria-hidden"?: undefined;
    role?: undefined;
    "aria-label"?: undefined;
};
export declare function Photo({ src, alt, ratio, fit, fallbackIcon, fallbackText, loading, isPriority, ...rest }: PhotoProps): import("react").JSX.Element;
export {};
