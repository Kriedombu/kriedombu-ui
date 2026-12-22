import { type ReactNode } from "react";
export declare function WithReason({ reason, render, slot, }: {
    reason: string;
    /** 이유 글의 id를 받아 버튼 그룹을 그린다 — 버튼에 aria-describedby={id} */
    render: (id: string) => ReactNode;
    /** 이유 글의 data-slot */
    slot?: string;
}): import("react").JSX.Element;
