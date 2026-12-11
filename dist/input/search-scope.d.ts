import { type ReactNode } from "react";
/** 서버 컴포넌트(FilterBar)도 감쌀 수 있게 이 파일만 클라이언트 */
export declare function SearchScope({ children }: {
    children: ReactNode;
}): import("react").JSX.Element;
export declare const useInSearch: () => boolean;
