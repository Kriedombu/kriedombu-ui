import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import type { PhotoRatio } from "./AspectRatio.tsx";
export type GalleryImage = {
    id: string;
    /** 큰 그림 주소 */
    large: string | null;
    /** 작은 사진 주소 */
    small: string | null;
};
export type GalleryProps = DomProps & {
    /** 상품 이름 */
    label: string;
    /** 정한 순서 */
    images: readonly GalleryImage[];
    index?: number;
    defaultIndex?: number;
    onChange?: (index: number) => void;
    ratio?: PhotoRatio;
    fallbackIcon?: ReactNode;
};
export declare function Gallery({ label, images, index, defaultIndex, onChange, ratio, fallbackIcon, ...rest }: GalleryProps): import("react").JSX.Element;
