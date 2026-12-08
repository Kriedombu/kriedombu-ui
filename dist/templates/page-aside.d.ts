import { type ReactNode } from "react";
export type PageAsideProps = {
    /** 두 열에서 따라옴(asideSticky) */
    sticky?: boolean;
    /** 상세 옆칸 폭(data-width — half면 최대 448) */
    width?: 256 | 320 | "half";
    /** 옆칸 맨 위 머리(DetailPage headerAt "aside" — 결정 162 G16) — 옆칸 자리 안이라 함께 따라오고 길이 재기에도 듦 */
    head?: ReactNode;
    children: ReactNode;
};
export declare function PageAside({ sticky, width, head, children, }: PageAsideProps): import("react").JSX.Element;
/** 본문 칸 자리(.kui-page-main) — 상세 두 열의 본문 칸(사진 칸)이 따라옴(mainSticky — 결정 162 G17) */
export declare function PageMain({ sticky, children, }: {
    /** 두 열에서 따라옴(mainSticky) */
    sticky?: boolean;
    children: ReactNode;
}): import("react").JSX.Element;
