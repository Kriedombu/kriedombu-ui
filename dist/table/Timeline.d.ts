import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type TimelineItem = {
    id: string;
    text: ReactNode;
    /** 기계가 읽는 때(ISO)와 보이는 글(2026.11.25 14:20 — 05 30-23) */
    at: {
        dateTime: string;
        text: string;
    };
    /** 활동 variant의 「누가」 — 없으면 점(05 30-22) */
    who?: string;
    /** 「담당자 정정」처럼 글 뒤에 */
    note?: ReactNode;
};
export type TimelineProps = DomProps & {
    items: readonly TimelineItem[];
    /** dots = 점 + 잇는 선 · activity = 얼굴 + 「누가 무엇을」 + 때 */
    variant?: "dots" | "activity";
    /** 섹션 이름 — 보이는 제목이 있으면 aria-labelledby */
    label?: string;
    /** 기록이 없을 때 — 기본 「아직 기록이 없습니다.」 */
    empty?: ReactNode;
};
export declare function Timeline({ items, variant, label, empty, ...rest }: TimelineProps): import("react").JSX.Element;
