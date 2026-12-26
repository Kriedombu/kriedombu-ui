import { type FormEvent, type ReactNode, type RefObject } from "react";
import { type SpinnerPlacement } from "../button/Button.tsx";
import { type DomProps } from "../core/dom-props.ts";
import { type DialogError } from "./dialog-parts.tsx";
import { type OverlayProps } from "./use-overlay.ts";
type Common = DomProps & OverlayProps & {
    /** 다이얼로그 제목 — 다이얼로그의 이름 */
    title: ReactNode;
    children: ReactNode;
    /** 폼 다이얼로그에서는 버튼 그룹 왼쪽, 안내 다이얼로그에서는 아래 줄 */
    footer?: ReactNode;
    /** 연 버튼이 사라졌을 때 포커스가 갈 위치(없으면 본문) */
    returnFocus?: RefObject<HTMLElement | null>;
    /** 제목 아래 한 줄 설명 — 다이얼로그의 설명(aria-describedby · Radix Dialog.Description) */
    description?: ReactNode;
    /** × 이름 — 없으면 제목이 글이면 「{제목} 닫기」, 아니면 「창 닫기」 */
    closeLabel?: string;
    /** 너비 — default 448(--kui-form-max) · wide 800(--kui-dialog-wide — 그림 · 움직이는 예시를 보이는 안내). 좁은 화면은 둘 다 화면 안 */
    size?: "default" | "wide";
};
export type FormDialogProps = Common & ({
    kind?: "form";
    /** 끝나면 닫히고, 던지면 열린 채 */
    onSubmit: (e: FormEvent<HTMLFormElement>) => void | Promise<unknown>;
    /** 참이면 닫을 때 이탈 확인 */
    isDirty?: boolean;
    /** 쓰는 쪽이 정하면 안의 상태를 쓰지 않는다 — 처리 중이 끝나면(error가 없으면) 닫힌다 */
    isPending?: boolean;
    pendingLabel?: string;
    /** 처리 중 글 옆 스피너의 위치(1 Button spinnerPlacement) */
    spinnerPlacement?: SpinnerPlacement;
    submitLabel?: string;
    cancel?: string;
    /** 되돌릴 수 없는 입력(정지 · 취소 요청)은 danger */
    tone?: "primary" | "danger";
    /** 거절 이유 — 본문 끝 */
    error?: DialogError | null;
    /** 보내기 잠금 — 저장 버튼 누름 · 필드의 Enter 모두 보내지 않음 */
    isSubmitDisabled?: boolean;
    /** 잠근 이유 — 저장 버튼 아래 보이는 글. 있으면 버튼은 흐린 채 포커스를 받고 이유와 함께 읽힘(없으면 비활성) */
    disabledReason?: string;
} | {
    kind: "info";
    onSubmit?: undefined;
});
/** 폼 다이얼로그 · 안내 다이얼로그(kind="info") */
export declare function FormDialog(props: FormDialogProps): import("react").JSX.Element;
export {};
