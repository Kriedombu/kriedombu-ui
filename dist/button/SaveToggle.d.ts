import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type SaveToggleProps = DomProps & {
    isSelected?: boolean;
    defaultSelected?: boolean;
    /** 응답을 기다리지 않고 바로 바뀐다 — 실패하면 앱이 복원한다(제어됨) */
    onChange?: (isSelected: boolean) => void;
    /** 여럿일 때 접근 가능한 이름에 붙일 대상 */
    itemLabel?: string;
    /** 눌러도 바뀌지 않고 아래에 안내 */
    isGuest?: boolean;
    /** 안내 내용 — 로그인 주소의 next는 앱이 정함 */
    guestNotice?: ReactNode;
    /** 잠금 — 모양 그대로, 다시 눌러도 나가지 않음 */
    isPending?: boolean;
    isDisabled?: boolean;
};
/** 찜 — 보이는 글과 이름은 「찜하기」 그대로, 하트와 aria-pressed로 알린다(05 10-8) */
export declare function SaveToggle({ isSelected, defaultSelected, onChange, itemLabel, isGuest, guestNotice, isPending, isDisabled, ...rest }: SaveToggleProps): import("react").JSX.Element;
