import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type ButtonGroupProps = DomProps & {
    /** 적은 순서 = 읽는 순서 = 왼쪽부터. 취소 먼저, 주 단추 끝 */
    children: ReactNode;
    /** 폼 끝은 start, 창 바닥과 머리는 end */
    align?: "start" | "end";
    /** 부모 480 이하에서 같은 폭으로 나눠 채움 */
    stackNarrow?: boolean;
    /** 안의 취소가 잠기고 주 단추가 처리 중 */
    isPending?: boolean;
};
export declare function ButtonGroup({ children, align, stackNarrow, isPending, ...rest }: ButtonGroupProps): import("react").JSX.Element;
