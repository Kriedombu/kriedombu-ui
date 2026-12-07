import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import { type PhotoCover } from "../photo/Photo.tsx";
import type { HeadingLevel } from "./Panel.tsx";
export type BannerAction = {
    label: string;
    href: string;
    /** 새 탭 · 체험 계정 같은 안내 — 설명으로 읽힌다(strip은 title로도 보인다) */
    hint?: string;
    isNewTab?: boolean;
};
/** block 판 한 칸의 그림 — Photo 자료. alt가 빈 글이면 장식(판 칸 640 아래에서 숨김), 뜻 있는 글이면 좁을 때 글 위로 쌓는다(G6-6) */
export type BannerMedia = {
    /** 없거나 null이면 표지 자리(seed 색 · cover 글) */
    src?: string | null;
    alt: string;
    seed?: string;
    cover?: PhotoCover;
};
type BannerBlockBase = {
    variant?: "block";
    title: ReactNode;
    description?: ReactNode;
    headingLevel?: HeadingLevel;
    /** 제목 위 짧은 분류 글(20자 안쪽 — Carbon eyebrow) */
    eyebrow?: string;
    /** 판 끝 칸의 그림(16:9) */
    media?: BannerMedia;
};
export type BannerProps = DomProps & ((BannerBlockBase & {
    /** 있으면 배너 전체가 앱 링크 — actions와 함께 못 씀 */
    href?: string;
    actions?: never;
}) | (BannerBlockBase & {
    /** 행동 둘까지 — 앞 = 주 단추 · 뒤 = 보조 단추. 있으면 판 바탕이 옅은 판 · href와 함께 못 씀 */
    actions: readonly [BannerAction, BannerAction?];
    href?: never;
}) | {
    variant: "strip";
    /** 넓은 글 — 늘 한 줄, 넘치면 말줄임 + 풍선 */
    text: string;
    /** 좁은 글(부모 640 이하). 없으면 text */
    shortText?: string;
    action?: BannerAction;
    "aria-label": string;
});
export declare function Banner(props: BannerProps): import("react").JSX.Element;
export {};
