import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type SplitPaneSection = {
    id: string;
    label: string;
};
export type SplitPaneProps = DomProps & {
    /** 왼쪽 칸의 몫(0-1) — 조절할 때 */
    ratio?: number;
    /** 처음 몫(기본 반반) — 앱이 기억한 값 */
    defaultRatio?: number;
    /** 끌기를 놓을 때 · 글쇠 · 단추로 바뀔 때 */
    onRatioChange?: (ratio: number) => void;
    /** 칸의 최소 폭(px) */
    minSize?: number;
    /** 막대의 이름 */
    label?: string;
    /** 두 칸의 이름(앞 둘) — 칸이 따로 스크롤할 때(넘칠 때) 영역 이름. 아래 고정 이동 단추는 없다(W2 판정 3-1) */
    sections?: readonly SplitPaneSection[];
    /** 두 칸 */
    children: ReactNode;
};
export declare function SplitPane({ ratio: own, defaultRatio, onRatioChange, minSize, label, sections, children, ...rest }: SplitPaneProps): import("react").JSX.Element;
