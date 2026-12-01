import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
/** 제거하기 전 — 막대가 다음 초점을 기억한다. 두 번 누름이면 false */
export declare const WillRemove: import("react").Context<(li: HTMLElement | null) => boolean>;
export type StickyBarItemProps = DomProps & {
    name: string;
    /** 이름을 누르면 가는 곳 */
    href?: string;
    /** 재고 적음 같은 흐린 글 */
    note?: ReactNode;
    /** 금액 */
    amount?: ReactNode;
    /** 「2묶음」 */
    quantity?: ReactNode;
    onLess?: () => void;
    onMore?: () => void;
    /** 더 줄일 수 없는 까닭 — 있으면 눌러도 나가지 않고 이름에 붙는다 */
    lessLock?: string;
    moreLock?: string;
    onRemove?: () => void;
};
export declare function StickyBarItem({ name, href, note, amount, quantity, onLess, onMore, lessLock, moreLock, onRemove, ...rest }: StickyBarItemProps): import("react").JSX.Element;
