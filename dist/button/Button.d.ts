import type { ReactNode, Ref } from "react";
import type { ButtonProps as AriaButtonProps } from "react-aria-components";
import { type DomProps } from "../core/dom-props.ts";
export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "text";
/** md 버튼 높이 · sm 섹션의 「수정」(글 그대로) · xs 표 안 처리(12/16) */
export type ButtonSize = "md" | "sm" | "xs";
/** 스피너 · 그림이 글의 어느 쪽에 서는지 — start 앞 · end 뒤 */
export type SpinnerPlacement = "start" | "end";
export type ButtonProps = DomProps & {
    children: ReactNode;
    variant?: ButtonVariant;
    /** outline · ghost · text에서 글만 위험색 */
    tone?: "danger";
    size?: ButtonSize;
    /** true 늘 꽉 · narrow 부모 480 이하에서만 */
    fullWidth?: boolean | "narrow";
    /** 처리 중 — 흐리지 않고 다시 눌러도 나가지 않는다 */
    isPending?: boolean;
    /** 처리 중에 읽는 글 — 글을 보이지 않는 처리 중(기본)은 보이는 이름 뒤에 붙어 읽힌다(「저장 처리 중」).
     *  버튼 글의 동사를 되풀이하지 않는다(「저장 저장 중」). showPendingLabel이면 보이는 글 */
    pendingLabel?: string;
    /** 처리 중 글을 보이게(확인 다이얼로그) */
    showPendingLabel?: boolean;
    /** 처리 중 글을 보일 때 스피너의 위치 — start 글 앞 · end 글 뒤(HeroUI v2 Button의 같은 이름). 글을 보이지 않는 처리 중은 늘 가운데 */
    spinnerPlacement?: SpinnerPlacement;
    /** 글이 바뀌는 버튼이 미리 알려 주는 나올 글 */
    labels?: readonly ReactNode[];
    startIcon?: ReactNode;
    endIcon?: ReactNode;
    ref?: Ref<HTMLButtonElement>;
    /** 폼으로 보낼 때 name과 짝이 되는 값 — 같은 name의 제출 버튼 여럿 가운데 누른 것을 받는 쪽이 가린다 */
    value?: AriaButtonProps["value"];
} & Pick<AriaButtonProps, "type" | "name" | "form" | "formAction" | "isDisabled" | "onPress" | "autoFocus" | "slot">;
export declare function Button({ children, variant, tone, size, fullWidth, isPending: ownPending, pendingLabel, showPendingLabel, spinnerPlacement, labels, startIcon, endIcon, type, name, value, form, formAction, isDisabled: ownDisabled, onPress, autoFocus, slot, ref, ...rest }: ButtonProps): import("react").JSX.Element;
