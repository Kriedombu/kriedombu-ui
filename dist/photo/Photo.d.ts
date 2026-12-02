import { type ReactNode, type RefObject } from "react";
import { type DomProps } from "../core/dom-props.ts";
import { type PhotoRatio } from "./AspectRatio.tsx";
import { type PhotoLoad, type PhotoState } from "./use-photo.ts";
export type PhotoFit = "contain" | "cover";
/** 사진이 없거나 받지 못했을 때의 자리 — icon 상자 그림(기본) · tone 시드 색 칸 · stripes 줄무늬 */
export type PhotoPlaceholder = "icon" | "tone" | "stripes";
/** tone 칸 위의 표지 글 — 제목(네 줄까지) · 보조 글(한 줄) */
export type PhotoCover = {
    title: string;
    sub?: string;
};
export type PhotoProps = DomProps & {
    /** 없으면 자리표시 */
    src?: string | null;
    /** ""면 장식 */
    alt: string;
    ratio?: PhotoRatio;
    fit?: PhotoFit;
    /** 사진이 없거나 받지 못했을 때의 자리 — icon(기본) · tone · stripes */
    placeholder?: PhotoPlaceholder;
    /** tone의 색을 고르는 시드 — 같은 시드는 늘 같은 색. 없으면 표지 제목 → alt */
    seed?: string;
    /** tone 칸 위 표지 글 */
    cover?: PhotoCover;
    /** icon의 앱 분류 그림 — 기본은 상자 */
    fallbackIcon?: ReactNode;
    /** 자리표시 글(「이미지 준비 중」) — icon은 그림 아래 · stripes는 가운데 */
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
    placeholder?: PhotoPlaceholder;
    seed?: string;
    cover?: PhotoCover;
    fallbackIcon?: ReactNode;
    fallbackText?: string;
    loading?: "lazy" | "eager";
    isPriority?: boolean;
    load: PhotoLoad;
    imgRef: RefObject<HTMLImageElement | null>;
};
/** 틀 안을 채우는 것 — img 또는 자리표시(넘김 · 관리가 같이 쓴다) */
export declare function PhotoFill({ alt, fit, placeholder, seed, cover, fallbackIcon, fallbackText, loading, isPriority, load, imgRef, }: FillProps): import("react").JSX.Element;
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
export declare function Photo({ src, alt, ratio, fit, placeholder, seed, cover, fallbackIcon, fallbackText, loading, isPriority, ...rest }: PhotoProps): import("react").JSX.Element;
export {};
