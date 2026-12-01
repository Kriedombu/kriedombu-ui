import { type LinkProps } from "../behavior/aria-router.tsx";
export declare function LinkRoot({ download, onStart, scroll, ...props }: Omit<LinkProps, "download"> & {
    download?: true | string | (() => string);
    onStart?: () => void;
}): import("react").JSX.Element;
