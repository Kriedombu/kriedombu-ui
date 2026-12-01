import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type ManagedImage = {
    key: string;
    src: string | null;
};
export type PhotoProblem = {
    title: string;
    detail?: string;
};
export type PhotoResult = {
    ok: true;
    images: ManagedImage[];
    cover: string | null;
} | {
    ok: false;
    problem: PhotoProblem;
    canRetry?: boolean;
} | {
    ok: false;
    conflict: PhotoProblem;
} | {
    ok: false;
    unsure: PhotoProblem;
};
export type PhotoArrange = {
    /** 지금 들고 있는 목록 · 대표(서버가 비교) */
    base: string[];
    baseCover: string | null;
    keys: string[];
    cover: string | null;
};
export type PhotoManagerProps = DomProps & {
    /** 상품 이름(대체 글) */
    label: string;
    images: readonly ManagedImage[];
    cover: string | null;
    /** 최대 장수 */
    limit?: number;
    /** 받는 형식 */
    accept?: readonly string[];
    /** 형식 글(「JPG · PNG」) — 형식이 틀린 파일의 이유에 쓴다 */
    acceptLabel?: string;
    title?: string;
    headingLevel?: 2 | 3 | 4;
    description?: ReactNode;
    /** 0장일 때 */
    emptyText?: ReactNode;
    onUpload: (file: File, options: {
        replace?: string;
    }) => Promise<PhotoResult>;
    onArrange: (change: PhotoArrange) => Promise<PhotoResult>;
    /** 새로 받기 — 앱이 images · cover를 새로 넘긴다 */
    onReload: () => Promise<unknown>;
};
export declare function PhotoManager({ label, images, cover: coverProp, limit, accept, acceptLabel, title, headingLevel, description, emptyText, onUpload, onArrange, onReload, ...rest }: PhotoManagerProps): import("react").JSX.Element;
