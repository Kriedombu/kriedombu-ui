import { type ReactNode, type RefObject } from "react";
import { type SpinnerPlacement } from "../button/Button.tsx";
import { type DomProps } from "../core/dom-props.ts";
import { type StatusKind } from "../status/StatusIcon.tsx";
import { type DialogError } from "./dialog-parts.tsx";
import { type OverlayProps, type UseOverlayOptions } from "./use-overlay.ts";
export type ConfirmDialogProps = DomProps & OverlayProps & {
    /** 질문 */
    title: ReactNode;
    children?: ReactNode;
    /** 되돌릴 수 없음 같은 줄 */
    notes?: readonly ReactNode[];
    /** 머리 그림 — null이면 없음 */
    icon?: StatusKind | null;
    /** 주 단추 색 */
    tone?: "danger" | "primary";
    /** 주 단추 동사 */
    action: string;
    pendingLabel?: string;
    /** 처리 중 글 옆 도는 표시의 자리(주 단추 · 중단 단추 — 1 Button spinnerPlacement · W2 D2 1) */
    spinnerPlacement?: SpinnerPlacement;
    /** 닫는 글 */
    cancel?: string;
    /** 끝나면 닫히고, 던지면 열린 채 */
    onConfirm: (signal: AbortSignal) => void | Promise<unknown>;
    /** 쓰는 쪽이 정하면 안의 상태를 쓰지 않는다 — 처리 중이 끝나면(error가 없으면) 닫힌다 */
    isPending?: boolean;
    /** 처리 중의 진행 글. 나중에 생기는 글이면 null로 자리를 비워 둔다 */
    busyNote?: ReactNode;
    /** 있으면 처리 중에 닫는 단추가 「중단」 */
    onAbort?: () => void;
    abortLabel?: string;
    /** 거절 이유 */
    error?: DialogError | null;
    isConfirmDisabled?: boolean;
    /** 이름을 쳐야 하는 삭제 — 다르면 누를 때 오류로 알린다 */
    confirmText?: string;
    /** 연 단추가 사라졌을 때 초점이 갈 자리(없으면 본문) */
    returnFocus?: RefObject<HTMLElement | null>;
};
/** 안쪽 — 입력 창의 떠날 때 안내 · 61이 초점 자리를 정한다 */
export type ConfirmInnerProps = ConfirmDialogProps & Pick<UseOverlayOptions, "opener" | "isRefocusOff">;
/** 던진 뒤 — 칸의 오류면 첫 칸으로, 아니면 이유를 보인다(앱이 error를 주지 않았으면 기본 글 — 05 50-2) */
export declare function useFailure(content: RefObject<HTMLElement | null>, error: DialogError | null | undefined, isWorking: boolean): {
    start: () => void;
    fail: () => void;
    shown: DialogError | null;
};
/** 쓰는 쪽이 정하는 처리 중 — 끝날 때까지 기다린다 */
export declare function usePendingEnd(isPending: boolean | undefined): () => Promise<void>;
export declare const isThenable: (r: unknown) => r is PromiseLike<unknown>;
export declare function ConfirmInner({ trigger, isOpen, defaultOpen, onOpenChange, returnFocus, opener, isRefocusOff, ...props }: ConfirmInnerProps): import("react").JSX.Element;
/** 확인 창 — 되돌릴 수 없거나 크게 바꾸는 일을 하기 전에 묻는다 */
export declare function ConfirmDialog(props: ConfirmDialogProps): import("react").JSX.Element;
