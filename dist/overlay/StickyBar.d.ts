import { type ReactNode, type RefObject } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type StickyBarProps = DomProps & {
    /** 틀 안이면 sticky */
    position?: "fixed" | "sticky";
    /** 「합계」 */
    summaryLabel?: ReactNode;
    /** 금액 */
    summaryValue?: ReactNode;
    /** 풀이(부가세 별도 …) */
    summaryNote?: ReactNode;
    /** 단추 한둘 — 보조 왼쪽 · 주 오른쪽 */
    children: ReactNode;
    /** 펼칠 목록 — StickyBarItem들 */
    detail?: ReactNode;
    /** 머리 줄 글 */
    detailLabel?: ReactNode;
    isExpanded?: boolean;
    defaultExpanded?: boolean;
    onExpandedChange?: (isExpanded: boolean) => void;
    /** 전체 비우기 — 확인 창은 앱이 연다 */
    onClear?: () => void;
    clearLabel?: string;
    /** 거절 · 오류(65) */
    notice?: ReactNode;
    /** 저장 막대(60+) — 바뀐 곳의 수. 0이면 감춘다 */
    changed?: number;
    /** 막대가 사라진 뒤 */
    onHidden?: () => void;
    /** 막대가 사라질 때 초점 — 없으면 막대 밖 마지막 칸, 그것도 없으면 본문 */
    returnFocus?: RefObject<HTMLElement | null>;
};
/** 아래 고정 막대 — 합계와 주 동작을 늘 보인다. changed를 주면 저장 막대(60+) */
export declare function StickyBar(props: StickyBarProps): import("react").JSX.Element;
