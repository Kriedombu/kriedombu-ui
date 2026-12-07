import { type ReactNode } from "react";
export type PageAsideProps = {
    /** 두 열에서 따라옴(asideSticky) */
    sticky?: boolean;
    /** 상세 옆칸 폭(data-width — half면 최대 448) */
    width?: 256 | 320 | "half";
    children: ReactNode;
};
export declare function PageAside({ sticky, width, children }: PageAsideProps): import("react").JSX.Element;
