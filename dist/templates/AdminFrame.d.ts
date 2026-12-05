import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import { type Crumb } from "../nav/Breadcrumb.tsx";
import { type SideNavGroup } from "../nav/SideNav.tsx";
export type AdminFrameProps = DomProps & {
    /** 로고 줄 — 이름(접히면 숨은 글) · 그림(장식) */
    brand: DomProps & {
        name: string;
        logo?: ReactNode;
    };
    /** 옆 메뉴 묶음 */
    nav: readonly SideNavGroup[];
    /** 아래 자리의 사람 — 이름 · 역할 */
    user?: {
        name: string;
        description?: string;
    };
    /** 상단바의 지금 위치 — 마지막은 href 없이 */
    crumbs: readonly Crumb[];
    /** 본문(틀 — ListPage · DetailPage …) */
    children: ReactNode;
};
/** 어드민 셸 틀 */
export declare function AdminFrame({ brand, nav, user, crumbs, children, ...rest }: AdminFrameProps): import("react").JSX.Element;
