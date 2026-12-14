import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type FilterDrawerProps = DomProps & {
    /** 버튼 글 · 드로어 이름 — 기본 「필터」 */
    label?: string;
    /** 걸린 조건 수 — 0이면 숫자를 붙이지 않음(05 10-27) */
    count?: number;
    /** right(기본) · left는 드로어 58, bottom은 bottom sheet 59(손잡이 + ×), auto는 화면 768 아래 bottom sheet · 위 오른쪽 드로어(인스턴스 하나) */
    placement?: "right" | "left" | "bottom" | "auto";
    /** 닫고 결과로 가는 버튼 글 — 「24개 보기」는 앱이 만든다. 0건이면 앱이 준 글 그대로 */
    resultLabel?: string;
    /** 결과 수를 불러오는 동안 — primary 버튼이 앞 글을 지키고 처리 중(05 10-27) */
    isLoading?: boolean;
    /** 드로어 안 조건을 모두 푼다 — 없고 resetHref도 없으면 버튼 하나 */
    onReset?: () => void;
    /** 링크 형태 초기화 — 조건을 모두 뺀 주소 */
    resetHref?: string;
    /** 초기화한 조건을 복원한다 — 있으면 초기화 뒤 같은 위치에 「실행 취소」 */
    onUndo?: () => void;
    /** 링크 형태 — 초기화 앞의 주소. 없으면 누를 때의 주소를 기억한다 */
    undoHref?: string;
    /** 링크 형태는 기록을 더하지 않는다(05 70-7) */
    replace?: boolean;
    isOpen?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (isOpen: boolean) => void;
    isDisabled?: boolean;
    /** 드로어 안의 조건(FilterPanel · 28 · 29 · 31 …) */
    children: ReactNode;
};
export declare function FilterDrawer({ label, count, placement, resultLabel, isLoading, onReset, resetHref, onUndo, undoHref, replace, isOpen, defaultOpen, onOpenChange, isDisabled, children, ...rest }: FilterDrawerProps): import("react").JSX.Element;
