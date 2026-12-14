import { type RefObject } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type FilterChip = {
    key: string;
    label: string;
};
export type FilterChipsProps = DomProps & {
    items: readonly FilterChip[];
    /** 있으면 링크 형태 — 그 조건만 뺀 주소 */
    getRemoveHref?: (key: string) => string;
    /** 링크 형태 — 조건을 모두 뺀 주소 */
    clearHref?: string;
    /** 링크 형태 — 초기화 앞의 주소. 없으면 누를 때의 주소를 기억한다 */
    undoHref?: string;
    /** 링크 형태 — 기록을 더하지 않고 바꾼다(05 70-7). 뒤로 가기로 앞 조건에 가게 하려면 `false` */
    replace?: boolean;
    onRemove?: (keys: string[]) => void;
    onClear?: () => void;
    /** 초기화한 조건을 복원한다 — 있으면 「실행 취소」가 다음 조건을 걸 때까지 남는다 */
    onUndo?: () => void;
    total?: number;
    allTotal?: number;
    /** 기본 「건」 */
    unit?: string;
    isLoading?: boolean;
    clearLabel?: string;
    /** 칩을 다 풀었을 때 포커스가 갈 검색 필드 — 없으면 가까운 검색 영역의 입력 */
    searchRef?: RefObject<HTMLElement | null>;
};
export declare function FilterChips({ items, getRemoveHref, clearHref, undoHref, replace, onRemove, onClear, onUndo, total, allTotal, unit, isLoading, clearLabel, searchRef, ...rest }: FilterChipsProps): import("react").JSX.Element;
