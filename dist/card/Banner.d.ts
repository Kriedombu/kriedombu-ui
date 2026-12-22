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
/** block 패널 한 열의 그림 — Photo 데이터. alt가 빈 글이면 장식(패널 640 아래에서 숨김), 뜻 있는 글이면 좁을 때 글 위로 쌓는다 */
export type BannerMedia = {
    /** 없거나 null이면 플레이스홀더(seed 색 · cover 글) */
    src?: string | null;
    alt: string;
    seed?: string;
    cover?: PhotoCover;
};
type BannerBlockBase = {
    variant?: "block";
    title: ReactNode;
    /** 제목 아래 설명 — href가 있으면 링크 이름에 제목과 함께 들어간다 */
    description?: ReactNode;
    headingLevel?: HeadingLevel;
    /** 제목 위 짧은 분류 글(20자 안쪽 — Carbon eyebrow) */
    eyebrow?: string;
    /** 패널 끝 열의 그림(16:9) */
    media?: BannerMedia;
};
export type BannerProps = DomProps & ((BannerBlockBase & {
    /** 있으면 배너 전체가 앱 링크 — actions와 함께 못 씀 */
    href?: string;
    actions?: never;
}) | (BannerBlockBase & {
    /** 액션 둘까지 — 앞 = primary 버튼 · 뒤 = 보조 버튼. 있으면 패널 바탕이 옅은 패널 · href와 함께 못 씀 */
    actions: readonly [BannerAction, BannerAction?];
    href?: never;
}) | {
    variant: "strip";
    /** 넓은 글 — 늘 한 줄, 넘치면 말줄임 + 툴팁 */
    text: string;
    /** 좁은 글(부모 640 이하). 없으면 text */
    shortText?: string;
    /** 글 끝 링크 하나 — isNewTab이면 새 탭으로 열고, hint(없고 새 탭이면 「(새 탭)」)는 설명으로 읽힌다 */
    action?: BannerAction;
    "aria-label": string;
});
type StripProps = Extract<BannerProps, {
    variant: "strip";
}>;
export declare function Banner(props: BannerProps): import("react").JSX.Element;
/** 템플릿 안쪽(패키지 밖으로 내보내지 않음) — 위 밴드가 아닌 자리의 strip(셸 없는 템플릿 바닥 밴드). 모양 · 읽기는 Banner strip 그대로이고
 *  셸 밖 최소 높이(--kui-top-h)에 제 높이를 적지 않는다 — 바닥 밴드는 그 최소 높이 안에 든다 */
export declare function BottomStrip(props: Omit<StripProps, "variant"> & {
    "aria-label": string;
}): import("react").JSX.Element;
export {};
