import { type ReactNode, type RefObject } from "react";
/** 거절 이유 — 본문 아래 65 danger. action은 「새로고침」 같은 버튼 */
export type DialogError = {
    title: ReactNode;
    detail?: ReactNode;
    action?: ReactNode;
};
export declare function DialogAlert({ error }: {
    error: DialogError | null;
}): import("react").JSX.Element | null;
/**
 * 다이얼로그가 떠 있는 동안 — <html data-kui-overlay>와 다이얼로그 요소.
 * 사라질 때 react-aria 라이브 리전을 비운다: 닫힌 다이얼로그의 버튼을 가리키던 「진행 중」 알림(이름 없는 role=img)이 남지 않게(50 공통 나)
 */
export declare function DialogLife({ onElement, }: {
    onElement: (el: HTMLElement | null) => void;
}): import("react").JSX.Element;
/** × — c-h-sm 정사각(밀도별 28 · 32 · 40). 닫는 것은 다이얼로그의 컨텍스트(slot="close")가 한다 */
export declare function DialogX({ label, isDisabled, }: {
    label: string;
    isDisabled?: boolean;
}): import("react").JSX.Element;
/** 여는 버튼이 있으면 react-aria 트리거 컨텍스트로, 없으면 다이얼로그만 */
export declare function OverlayTrigger({ trigger, anchor, isOpen, onOpenChange, children, }: {
    trigger: ReactNode;
    anchor: RefObject<HTMLSpanElement | null>;
    isOpen: boolean;
    onOpenChange: (v: boolean) => void;
    children: ReactNode;
}): string | number | bigint | boolean | Iterable<ReactNode> | Promise<string | number | bigint | boolean | import("react").ReactPortal | import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | import("react").JSX.Element | null | undefined;
/** 스크롤되는데 안에 포커스 받을 것이 없으면 Tab이 닿게 — 키로 읽을 수 있게 */
export declare function DialogBody({ className, children, bodyRef, slot, }: {
    className: string;
    children: ReactNode;
    /** 드로어는 drawer-body — HeroUI의 끌어 닫기가 이 이름을 보고 본문을 뺀다 */
    slot?: "dialog-body" | "drawer-body";
    bodyRef?: RefObject<HTMLDivElement | null>;
}): import("react").JSX.Element;
/** 처리 중에는 잠긴 글 필드와 클릭 — 모양은 그대로, 포커스도 그대로(05 50-5 · 20-3) */
export declare function useFieldLock(ref: RefObject<HTMLElement | null>, isLocked: boolean): void;
