import type { ReactNode, Ref } from "react";
import { type DomProps } from "../core/dom-props.ts";
import type { PageHeader } from "./types.ts";
export type ListDetailPageProps = DomProps & {
    /** 머리 줄 — 띠 머리(band)는 받지 않음: 화면 높이 틀이라 머리 칸이 목록 칸 위 한 줄(결정 161 G4 — 띠 머리는 목록 · 상세 · 폼 · 개요 틀) */
    header?: Omit<PageHeader, "band"> & {
        band?: never;
    };
    /** 목록 칸 — 이름(region의 aria-label) · 내용(표). isEmpty면 Tab에 서지 않음 */
    list: {
        label: string;
        children: ReactNode;
        isEmpty?: boolean;
    };
    /** 상세 칸 — 이름(section의 aria-label) · 내용. 없으면 한 열(목록이 비었을 때) */
    detail?: DomProps & {
        label: string;
        children: ReactNode;
    };
    /** 좁은 폭(부모 800 아래)에서 상세를 보임 — 머리 · 목록은 숨음 */
    showDetail?: boolean;
    /** 한 번 읽을 글(role=status — 넓은 폭에서 줄을 바꿨을 때) */
    announce?: string;
    /** 뿌리 요소(폭을 재는 앱 — ResizeObserver) */
    ref?: Ref<HTMLDivElement>;
};
/** 목록 옆 상세 틀 */
export declare function ListDetailPage({ header, list, detail, showDetail, announce, ref, ...rest }: ListDetailPageProps): import("react").JSX.Element;
