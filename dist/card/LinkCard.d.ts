import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type LinkCardProps = DomProps & {
    href: string;
    layout?: "card" | "tile";
    /** 제목 · 타일 이름 */
    title: string;
    /** card의 보조 글 · tile의 수 글 */
    description?: ReactNode;
    /** card의 이미지 영역(Photo 자리 표시자 · 플레이스홀더 · 아무 그림) — 장식이면 그 안에서 alt="" */
    media?: ReactNode;
    /** card의 제목 위 짧은 글(분류 · 상태) */
    eyebrow?: ReactNode;
    /** card의 형태 — vertical 그림 위 · 글 아래(기본) · horizontal 그림 왼쪽 · 글 오른쪽(리스트). 94 CardGrid 안에서는 그리드 orientation이 정한다(다르게 적으면 그리드가 이김 · 개발 경고) */
    orientation?: "vertical" | "horizontal";
    /** tile의 그림(24 · 선 1.6) */
    icon?: ReactNode;
    /** 할 일 · 끝남(05 여쭘-5) — 할 일은 흰 바탕 + 선, 끝남은 회색 + 체크와 글 */
    status?: "todo" | "done";
    /** 상태 글(「완료」) — 앱. 링크 이름에 들어간다 */
    statusText?: string;
    /** 이동 중 — 흐리지 않고, 다시 눌러도 나가지 않는다 */
    isPending?: boolean;
};
export declare function LinkCard({ href, layout, title, description, media, eyebrow, orientation: ownOrientation, icon, status, statusText, isPending, ...rest }: LinkCardProps): import("react").JSX.Element;
export type LinkTilesProps = DomProps & {
    /** 목록 이름 */
    "aria-label"?: string;
    /** LinkCard layout="tile"들 */
    children: ReactNode;
};
/** 분류 타일 그리드 — 4열, 부모 760 이상 8열, 사이 8 */
export declare function LinkTiles({ children, ...rest }: LinkTilesProps): import("react").JSX.Element;
