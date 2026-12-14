import { type DomProps } from "../core/dom-props.ts";
export type Crumb = {
    label: string;
    href?: string;
};
export type BreadcrumbProps = DomProps & {
    /** 처음부터 지금 화면까지 — 마지막은 href 없이 */
    items: readonly Crumb[];
    placement?: "page" | "bar";
    /** 마지막 항목의 글자 수(그림 글자) — bar 기본 28 */
    lastMax?: number;
    /** 이름 — 기본 breadcrumb(「현재 위치」) */
    label?: string;
};
/** SetCrumb이 정한 마지막 항목의 글(없으면 undefined) — 서버 첫 렌더는 늘 undefined */
export declare function useCrumbLast(): string | undefined;
/** 화면 안에 두면 그 화면이 보이는 동안 상단 바(`bar`) 현재 위치의 마지막 항목이 이 글이 된다 — 전체 이름은 화면 제목(h1)에.
 *  parentHref는 바로 위 항목(상위 화면)의 주소 — 온 목록의 조건을 복원할 때(listBack이 거른 주소). 둘이 붙어 있으면 나중에 붙은 것. 글이 바뀌어도 차례는 그대로 */
export declare function SetCrumb({ label, parentHref, }: {
    label: string;
    parentHref?: string;
}): null;
/** 그림 글자 n개까지 + 「…」 */
export declare function clipText(text: string, max: number): string;
export declare function Breadcrumb({ items, placement, lastMax, label, ...rest }: BreadcrumbProps): import("react").JSX.Element;
