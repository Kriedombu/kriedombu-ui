import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type ButtonGroupProps = DomProps & {
    /** 적은 순서 = 읽는 순서 = 왼쪽부터. 취소 먼저, primary 버튼 끝 */
    children: ReactNode;
    /** 폼 끝은 start, 다이얼로그 바닥과 헤더는 end */
    align?: "start" | "end";
    /** 부모 480 이하에서 같은 너비로 나눠 채움 */
    stackNarrow?: boolean;
    /** 안의 취소가 잠기고 primary 버튼이 처리 중 */
    isPending?: boolean;
};
export declare function ButtonGroup({ children, align, stackNarrow, isPending, ...rest }: ButtonGroupProps): import("react").JSX.Element;
