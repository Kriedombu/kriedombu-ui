import type { ReactNode, Ref } from "react";
import { type DomProps } from "../core/dom-props.ts";
import type { PageHeader, PageHeadSlots } from "./types.ts";
export type ListDetailPageProps = DomProps & Pick<PageHeadSlots, "primaryAction" | "secondaryActions" | "notice"> & {
    /** 헤더 행 — 밴드 헤더(band)는 받지 않음: 화면 높이 템플릿이라 헤더 영역이 목록 영역 위 한 줄(밴드 헤더는 목록 · 상세 · 폼 · 개요 템플릿) */
    header?: Omit<PageHeader, "band"> & {
        band?: never;
    };
    /** 목록 영역 — 이름(region의 aria-label) · 내용(표). isEmpty면 Tab에 서지 않음 */
    list: {
        label: string;
        children: ReactNode;
        isEmpty?: boolean;
    };
    /** 상세 영역 — 이름(section의 aria-label) · 내용 · 안쪽 여백(variant — inset 기본 --kui-card-p · flush 0). 없으면 한 열(목록이 비었을 때) */
    detail?: DomProps & {
        label: string;
        children: ReactNode;
        variant?: "inset" | "flush";
    };
    /** 좁은 너비(부모 800 아래)에서 상세를 보임 — 헤더 · 목록은 숨음(얼럿 칸은 보임) */
    showDetail?: boolean;
    /** 한 번 읽을 글(role=status — 넓은 너비에서 행을 바꿨을 때) */
    announce?: string;
    /** 루트 요소(너비를 측정하는 앱 — ResizeObserver) */
    ref?: Ref<HTMLDivElement>;
};
/** 목록 옆 상세 템플릿 */
export declare function ListDetailPage({ header, primaryAction, secondaryActions, notice, list, detail, showDetail, announce, ref, ...rest }: ListDetailPageProps): import("react").JSX.Element;
