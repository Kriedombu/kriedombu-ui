import { type ReactNode, type RefObject } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type StickyBarProps = DomProps & {
    /** 템플릿 안이면 sticky */
    position?: "fixed" | "sticky";
    /** 「합계」 */
    summaryLabel?: ReactNode;
    /** 금액 */
    summaryValue?: ReactNode;
    /** 설명(부가세 별도 …) */
    summaryNote?: ReactNode;
    /** 버튼 한둘 — 보조 왼쪽 · 주 오른쪽 */
    children: ReactNode;
    /** 펼칠 목록 — StickyBarItem들 */
    detail?: ReactNode;
    /** 헤더 행 글 */
    detailLabel?: ReactNode;
    isExpanded?: boolean;
    defaultExpanded?: boolean;
    onExpandedChange?: (isExpanded: boolean) => void;
    /** 전체 비우기 — 확인 다이얼로그는 앱이 연다 */
    onClear?: () => void;
    clearLabel?: string;
    /** 거절 · 오류(65) */
    notice?: ReactNode;
    /** 저장 바(60+) — 바뀐 곳의 수. 0이면 숨긴다 */
    changed?: number;
    /** 바가 사라진 뒤 */
    onHidden?: () => void;
    /** 바가 사라질 때 포커스 — 없으면 바 밖 마지막 필드, 그것도 없으면 본문 */
    returnFocus?: RefObject<HTMLElement | null>;
};
/** 하단 고정 바 — 합계와 주요 액션을 늘 보인다. changed를 주면 저장 바(60+) */
export declare function StickyBar(props: StickyBarProps): import("react").JSX.Element;
