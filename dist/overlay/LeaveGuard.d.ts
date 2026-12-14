import { type Navigate } from "../behavior/leave-guard-store.ts";
import type { DomProps } from "../core/dom-props.ts";
export type LeaveGuardProps = DomProps & {
    /** 앱의 라우터 — NextRouter 안이면 주지 않는다(NextRouter가 Next 라우터로 잇는다 · 루트 레이아웃의 서버 컴포넌트에 그대로 둔다). 주면 그것으로 옮긴다 */
    navigate?: Navigate;
};
/** @root 앱 루트에 하나 — 없으면 useLeaveGuard의 떠날 때 다이얼로그가 뜨지 않는다(docs/getting-started.md 섹션 5 · check:usage ⑪) */
export declare function LeaveGuard({ navigate, ...rest }: LeaveGuardProps): import("react").JSX.Element;
