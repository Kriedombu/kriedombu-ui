import { type FormEvent, type ReactNode, type RefObject } from "react";
import { type SpinnerPlacement } from "../button/Button.tsx";
import { type DomProps } from "../core/dom-props.ts";
import { type DialogError } from "./dialog-parts.tsx";
import { type OverlayProps } from "./use-overlay.ts";
type Common = DomProps & OverlayProps & {
    title: ReactNode;
    children: ReactNode;
    /** 입력 창에서는 단추 줄 왼쪽, 안내 창에서는 아래 줄 */
    footer?: ReactNode;
    /** 연 단추가 사라졌을 때 초점이 갈 자리(없으면 본문) */
    returnFocus?: RefObject<HTMLElement | null>;
};
export type FormDialogProps = Common & ({
    kind?: "form";
    /** 끝나면 닫히고, 던지면 열린 채 */
    onSubmit: (e: FormEvent<HTMLFormElement>) => void | Promise<unknown>;
    /** 참이면 닫을 때 떠날 때 안내 */
    isDirty?: boolean;
    /** 쓰는 쪽이 정하면 안의 상태를 쓰지 않는다 — 처리 중이 끝나면(error가 없으면) 닫힌다 */
    isPending?: boolean;
    pendingLabel?: string;
    /** 처리 중 글 옆 도는 표시의 자리(1 Button spinnerPlacement · W2 D2 1) */
    spinnerPlacement?: SpinnerPlacement;
    submitLabel?: string;
    cancel?: string;
    /** 되돌릴 수 없는 입력(정지 · 취소 요청)은 danger */
    tone?: "primary" | "danger";
    /** 거절 이유 — 본문 끝 */
    error?: DialogError | null;
} | {
    kind: "info";
    onSubmit?: undefined;
});
/** 입력 창 · 안내 창(kind="info") */
export declare function FormDialog(props: FormDialogProps): import("react").JSX.Element;
export {};
