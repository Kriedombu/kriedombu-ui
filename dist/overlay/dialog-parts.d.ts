import { type ReactNode, type RefObject } from "react";
/** 거절 이유 — 본문 아래 65 danger. action은 「새로고침」 같은 단추 */
export type DialogError = {
    title: ReactNode;
    detail?: ReactNode;
    action?: ReactNode;
};
export declare function DialogAlert({ error }: {
    error: DialogError | null;
}): import("react").JSX.Element | null;
/**
 * 창이 떠 있는 동안 — <html data-kui-overlay>와 창 요소.
 * 사라질 때 react-aria 알림 영역을 비운다: 닫힌 창의 단추를 가리키던 「진행 중」 알림(이름 없는 role=img)이 남지 않게(50 공통 나)
 */
export declare function DialogLife({ onElement, }: {
    onElement: (el: HTMLElement | null) => void;
}): import("react").JSX.Element;
/** × — 28 정사각. 닫는 것은 창의 문맥(slot="close")이 한다 */
export declare function DialogX({ label, isDisabled, }: {
    label: string;
    isDisabled?: boolean;
}): import("react").JSX.Element;
/** 여는 단추가 있으면 react-aria 트리거 문맥으로, 없으면 창만 */
export declare function OverlayTrigger({ trigger, anchor, isOpen, onOpenChange, children, }: {
    trigger: ReactNode;
    anchor: RefObject<HTMLSpanElement | null>;
    isOpen: boolean;
    onOpenChange: (v: boolean) => void;
    children: ReactNode;
}): string | number | bigint | boolean | Iterable<ReactNode> | Promise<string | number | bigint | boolean | import("react").ReactPortal | import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | import("react").JSX.Element | null | undefined;
/** 스크롤되는데 안에 초점 받을 것이 없으면 Tab이 닿게 — 글쇠로 읽을 수 있게 */
export declare function DialogBody({ className, children, bodyRef, slot, }: {
    className: string;
    children: ReactNode;
    /** 서랍은 drawer-body — HeroUI의 끌어 닫기가 이 이름을 보고 본문을 뺀다 */
    slot?: "dialog-body" | "drawer-body";
    bodyRef?: RefObject<HTMLDivElement | null>;
}): import("react").JSX.Element;
/** 처리 중에는 잠긴 글 칸과 누름 — 모양은 그대로, 초점도 그대로(05 50-5 · 20-3) */
export declare function useFieldLock(ref: RefObject<HTMLElement | null>, isLocked: boolean): void;
