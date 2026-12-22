import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type SwitchProps = DomProps & {
    isSelected?: boolean;
    defaultSelected?: boolean;
    /** 즉시 적용 — 여기서 서버에 요청하고, 실패하면 앱이 값을 되돌린다 */
    onChange?: (isSelected: boolean) => void;
    description?: ReactNode;
    isDisabled?: boolean;
    isReadOnly?: boolean;
    /** 응답을 기다리는 동안 잠근다 — 흐리지 않고 다시 눌러도 나가지 않는다 */
    isPending?: boolean;
    name?: string;
    form?: string;
    /** 켜졌을 때 폼에 나갈 값(name과 함께) — 없으면 「on」 */
    value?: string;
} & ({
    /** 켜짐과 꺼짐이 같은 글(「알림 받기」) — 보이는 이름 */
    children: ReactNode;
    "aria-label"?: string;
} | {
    children?: undefined;
    /** 보이는 글이 없을 때(표 셀 안 — 열 헤더가 뜻을 알림)의 이름 — 「상품 A 노출」처럼 행까지 담는다 */
    "aria-label": string;
});
export declare function Switch({ children, isSelected, defaultSelected, onChange, description, isDisabled, isReadOnly, isPending, name, form, value, ...rest }: SwitchProps): import("react").JSX.Element;
