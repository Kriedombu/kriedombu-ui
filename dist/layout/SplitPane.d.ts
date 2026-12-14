import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type SplitPaneSection = {
    id: string;
    label: string;
};
export type SplitPaneProps = DomProps & {
    /** 왼쪽 패널의 비율(0-1) — 조절할 때 */
    ratio?: number;
    /** 처음 비율(기본 반반) — 앱이 기억한 값 */
    defaultRatio?: number;
    /** 끌기를 놓을 때 · 키 · 버튼으로 바뀔 때 */
    onRatioChange?: (ratio: number) => void;
    /** 영역의 최소 너비(px) */
    minSize?: number;
    /** 스플리터의 이름 */
    label?: string;
    /** 두 영역의 이름(앞 둘) — 영역이 따로 스크롤할 때(넘칠 때) 영역 이름. 아래 고정 이동 버튼은 없다 */
    sections?: readonly SplitPaneSection[];
    /** 두 영역 */
    children: ReactNode;
};
export declare function SplitPane({ ratio: own, defaultRatio, onRatioChange, minSize, label, sections, children, ...rest }: SplitPaneProps): import("react").JSX.Element;
