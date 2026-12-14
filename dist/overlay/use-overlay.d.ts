import { type ReactNode, type RefObject } from "react";
export type OverlayProps = {
    /** 여는 버튼 하나. 없으면 isOpen · onOpenChange */
    trigger?: ReactNode;
    isOpen?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (isOpen: boolean) => void;
};
/** 열린 다이얼로그가 있는 동안 <html data-kui-overlay> — 겹치면 세고, 마지막이 닫히면 속성째 지운다(05 버튼 10) */
export declare function useOverlayMark(): void;
export type UseOverlayOptions = OverlayProps & {
    returnFocus?: RefObject<HTMLElement | null>;
    /** 처리 중 — 닫히지 않고 뒤로 가기도 막는다 */
    isLocked?: boolean;
    /** 닫아 달라는 요청을 가로챈다(입력 폼의 이탈 확인) — true면 닫지 않는다 */
    onCloseRequest?: () => boolean;
    /** 연 위치를 호출하는 쪽이 정한다 — react-aria가 돌려준 위치보다 앞선다 */
    opener?: () => HTMLElement | null;
    /** 닫힌 뒤 포커스를 옮기지 않는다(다른 다이얼로그가 맡는다) */
    isRefocusOff?: () => boolean;
    /** 연 위치가 사라졌을 때의 위치(returnFocus 다음) */
    fallback?: () => HTMLElement | null;
};
export declare function useOverlay({ trigger, isOpen, defaultOpen, onOpenChange, returnFocus, isLocked, onCloseRequest, opener: ownOpener, isRefocusOff, fallback, }: UseOverlayOptions): {
    open: boolean;
    close: () => void;
    request: (v: boolean) => void;
    anchor: RefObject<HTMLSpanElement | null>;
    setDialog: (el: HTMLElement | null) => void;
};
