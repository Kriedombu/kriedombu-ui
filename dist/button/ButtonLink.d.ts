import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import type { ButtonProps } from "./Button.tsx";
export type ButtonLinkProps = DomProps & Pick<ButtonProps, "size" | "tone" | "fullWidth" | "startIcon" | "endIcon" | "children"> & {
    href: string;
    variant?: Exclude<ButtonProps["variant"], "text">;
    /** false면 이동 뒤 위치 그대로 */
    scroll?: boolean;
    target?: "_blank";
    /** 새 탭일 때 화면 읽기에만 */
    srText?: ReactNode;
    /** 함수면 누를 때 파일 이름을 만든다 */
    download?: true | string | (() => string);
    /** 내려받기를 누를 때 한 번 — 시작 알림은 앱 */
    onStart?: () => void;
    /** 옆의 안내 글 id */
    describedBy?: string;
};
/** 버튼 모양의 링크 — 서버 컴포넌트에서도 그린다 */
export declare function ButtonLink({ href, variant, tone, size, fullWidth, scroll, target, srText, download, onStart, describedBy, startIcon, endIcon, children, ...rest }: ButtonLinkProps): import("react").JSX.Element;
