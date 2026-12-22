import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import type { SiteFrameTop } from "./SiteFrame.tsx";
export type PlainFrameProps = DomProps & {
    /** 바닥 — main 안 맨 끝. 짧은 화면에서도 화면 아래 끝에, 긴 화면은 내용 뒤에. children은 바닥 줄(좌우 --kui-gut 안) ·
     *  strip은 데모 밴드(55 Banner strip 데이터 — SiteFrame top과 같은 형 · 칸 끝까지) */
    footer?: DomProps & {
        children?: ReactNode;
        strip?: SiteFrameTop;
    };
    children: ReactNode;
};
/** 셸 없는 템플릿 */
export declare function PlainFrame({ footer, children, ...rest }: PlainFrameProps): import("react").JSX.Element;
