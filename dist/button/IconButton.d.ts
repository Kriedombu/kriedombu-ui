import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import { type TooltipPlacement } from "../overlay/Tooltip.tsx";
import type { ButtonProps } from "./Button.tsx";
export type IconButtonProps = DomProps & {
    /** 접근 이름이자 풍선 글 */
    label: string;
    /** 그림 16 */
    icon: ReactNode;
    variant?: "outline" | "ghost";
    /** 메뉴를 여는 단추처럼 풍선이 겹치면 false */
    tooltip?: boolean;
    tooltipPlacement?: TooltipPlacement;
} & Pick<ButtonProps, "isPending" | "pendingLabel" | "isDisabled" | "onPress" | "size" | "tone" | "type" | "slot" | "autoFocus" | "ref">;
/** 그림만 있는 네모 단추 — 풍선이 늘 이름을 보인다(규칙 3) */
export declare function IconButton({ label, icon, variant, tooltip, tooltipPlacement, isPending: ownPending, pendingLabel, isDisabled: ownDisabled, onPress, size, tone, type, slot, autoFocus, ref, ...rest }: IconButtonProps): import("react").JSX.Element;
