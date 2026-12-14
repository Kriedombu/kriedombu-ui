import { type ReactNode } from "react";
export type PageAsideProps = {
    /** 두 열에서 sticky(asideSticky) */
    sticky?: boolean;
    /** 상세 사이드 영역 너비(data-width — half면 최대 448) */
    width?: 256 | 320 | "half";
    /** 사이드 영역 맨 위 헤더(DetailPage headerAt "aside") — 사이드 영역 슬롯 안이라 함께 sticky가 되고 길이 측정에도 듦 */
    head?: ReactNode;
    children: ReactNode;
};
export declare function PageAside({ sticky, width, head, children, }: PageAsideProps): import("react").JSX.Element;
/** 본문 영역 슬롯(.kui-page-main) — 상세 두 열의 본문 영역(사진 영역)이 sticky(mainSticky) */
export declare function PageMain({ sticky, children, }: {
    /** 두 열에서 sticky(mainSticky) */
    sticky?: boolean;
    children: ReactNode;
}): import("react").JSX.Element;
