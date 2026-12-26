import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import type { PageBack } from "./types.ts";
export type DocumentPageProps = DomProps & {
    /** full 화면 높이 템플릿(기본) · phone 폰 너비 한 열 */
    width?: "full" | "phone";
    /** 위 바 — 뒤로 · 제목(h1) · 앞뒤 이동. id · data-* · aria-*는 바 루트(document-bar)에 그대로 */
    bar: DomProps & {
        back: Required<PageBack>;
        title: string;
        /** 몇 번째 · 전체 · 앞뒤 주소(null이면 그 끝) */
        pager?: {
            total: number;
            value: number;
            prevHref: string | null;
            nextHref: string | null;
        };
    };
    /** 남은 높이를 채우는 본문(SplitPane) */
    children: ReactNode;
};
/** 문서 + 패널 템플릿 */
export declare function DocumentPage({ width, bar, children, ...rest }: DocumentPageProps): import("react").JSX.Element;
