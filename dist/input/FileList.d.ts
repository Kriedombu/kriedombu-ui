import { type RefObject } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type FileItem = {
    id: string;
    name: string;
    /** 크기 · 페이지 수 */
    meta?: string;
    status: "idle" | "uploading" | "done" | "error";
    /** 0-100 — 없으면 정해지지 않은 진행 */
    progress?: number;
    error?: string;
    /** 있는 것만 버튼으로 — 거절은 onRemove, 실패는 onRetry */
    actions?: {
        onCancel?: () => void;
        onPreview?: () => void;
        onReplace?: () => void;
        onRemove?: () => void;
        onRetry?: () => void | Promise<unknown>;
    };
};
export type FileListProps = DomProps & {
    items: readonly FileItem[];
    /** 항목을 다 지웠을 때 포커스 — 올리기 버튼 */
    fallbackRef?: RefObject<HTMLElement | null>;
};
export declare function FileList({ items, fallbackRef, ...rest }: FileListProps): import("react").JSX.Element;
