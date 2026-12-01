import type { ReactNode } from "react";
/** 나올 수 있는 글을 한 칸에 겹쳐 폭을 가장 긴 글로 잡는다 — 글이 바뀌어도 폭이 그대로(명세 10 가-4) */
export declare function StableLabel({ children, labels, }: {
    /** 지금 보이는 글 */
    children: ReactNode;
    /** 나올 수 있는 글 전부 */
    labels?: readonly ReactNode[];
}): import("react").JSX.Element;
