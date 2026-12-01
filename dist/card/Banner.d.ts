import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import type { HeadingLevel } from "./Panel.tsx";
export type BannerAction = {
    label: string;
    href: string;
    /** 새 탭 · 체험 계정 같은 안내 — 설명으로 읽히고 title로도 보인다 */
    hint?: string;
    isNewTab?: boolean;
};
export type BannerProps = DomProps & ({
    variant?: "block";
    title: ReactNode;
    description?: ReactNode;
    /** 있으면 배너 전체가 앱 링크 */
    href?: string;
    headingLevel?: HeadingLevel;
} | {
    variant: "strip";
    /** 넓은 글 — 늘 한 줄, 넘치면 말줄임 + 풍선 */
    text: string;
    /** 좁은 글(부모 640 이하). 없으면 text */
    shortText?: string;
    action?: BannerAction;
    "aria-label": string;
});
export declare function Banner(props: BannerProps): import("react").JSX.Element;
