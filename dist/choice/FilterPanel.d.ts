import { type DomProps } from "../core/dom-props.ts";
export type FilterPanelItem = {
    /** 체크박스 그룹의 값 — 없으면 label */
    key?: string;
    label: string;
    /** 링크 항목의 주소 — 그 조건을 걸거나(켜고 끄기면 푼) 주소 */
    href?: string;
    isCurrent?: boolean;
    /** 글 뒤의 건수 */
    count?: number;
};
export type FilterPanelGroup = {
    title: string;
    /** link 하나 고르기(기본) · check 여럿 고르기 */
    kind?: "link" | "check";
    items: readonly FilterPanelItem[];
    /** check 그룹을 주소가 아니라 체크박스로 — 켠 값들 */
    onChange?: (keys: string[]) => void;
    /** 그룹 끝의 켜고 끄는 항목 하나(대런 「재고 있음만」) */
    toggle?: FilterPanelItem;
};
export type FilterPanelProps = DomProps & {
    groups: readonly FilterPanelGroup[];
    /** 그룹 제목 단계 — 기본 2 */
    headingLevel?: 2 | 3 | 4 | 5 | 6;
    /** 링크는 기록을 더하지 않는다(05 70-7) */
    replace?: boolean;
};
/** 서버 컴포넌트에서도 그린다(체크박스 그룹의 onChange는 앱의 클라이언트 파일에서) */
export declare function FilterPanel({ groups, headingLevel, replace, ...rest }: FilterPanelProps): import("react").JSX.Element;
