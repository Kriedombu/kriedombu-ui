import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type CompareState = "different" | "same" | "onlyLeft" | "onlyRight";
export type CompareItem = {
    id: string;
    label: ReactNode;
    left?: ReactNode;
    right?: ReactNode;
    state: CompareState;
};
export type ValueCompareProps = DomProps & {
    /** 표 이름 */
    label: string;
    items: readonly CompareItem[];
    /** 「내 입력」 */
    leftLabel: string;
    /** 「저장된 값」 */
    rightLabel: string;
    /** 같은 항목도 보임 */
    showSame?: boolean;
    /** 다름에서 굵게 할 쪽(05 30-31). 한쪽 없음은 있는 값만 600 */
    emphasize?: "right" | "left" | "both";
    /** 보일 행이 없을 때 대신(showSame=false로 같은 항목을 빼 0개가 된 때도) — 기본 「표시할 항목이 없습니다」 빈 상태(line) */
    empty?: ReactNode;
    /** 좁을 때 — list: 부모 480(표 최소 너비) 아래 항목마다 이름 · 두 값 · 같음/다름 글 목록 / scroll: 늘 표(넘치면 가로 스크롤) */
    narrow?: "list" | "scroll";
};
export declare function ValueCompare({ label, items, leftLabel, rightLabel, showSame, emphasize, empty, narrow, ...rest }: ValueCompareProps): import("react").JSX.Element;
