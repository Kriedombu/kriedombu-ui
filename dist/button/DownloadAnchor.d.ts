import { type AnchorHTMLAttributes } from "react";
export declare function DownloadAnchor({ download, onStart, isLocked, children, ...props }: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "download"> & {
    download?: true | string | (() => string);
    onStart?: () => void;
    /** 처리 중인 단추 줄 안 — 나가지 않는다 */
    isLocked?: boolean;
}): import("react").JSX.Element;
