import { type Navigate } from "../behavior/leave-guard-store.ts";
import type { DomProps } from "../core/dom-props.ts";
export type LeaveGuardProps = DomProps & {
    /** 앱의 라우터 */
    navigate: Navigate;
};
export declare function LeaveGuard({ navigate, ...rest }: LeaveGuardProps): import("react").JSX.Element;
