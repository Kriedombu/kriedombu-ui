import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
/** sm 24(활동의 사람) · md 32(사용자 메뉴) · lg 40(데모 88) · text 이름 두 줄 높이(--b-lh + --x-lh, 활동 목록) */
export type AvatarSize = "sm" | "md" | "lg" | "text";
export type AvatarProps = DomProps & {
    /** 첫 글자를 만든다 */
    name: string;
    /** 사진 */
    src?: string;
    size?: AvatarSize;
    /** 이름 글이 옆에 없을 때 — 그림에 이름(role=img)을 단다 */
    isAlone?: boolean;
};
/** 앞뒤 빈칸을 뗀 첫 렌더 글자 — 비면 "" */
export declare function firstGrapheme(name: string): string;
export declare function Avatar({ name, src, size, isAlone, ...rest }: AvatarProps): import("react").JSX.Element;
export type PersonProps = DomProps & {
    /** 사람 이름 — 글로 한 번 읽히고, 아바타의 첫 글자로도 쓴다(아바타는 읽지 않음) */
    name: string;
    src?: string;
    /** 이름 아래 보조 글 */
    description?: ReactNode;
    /** 기본은 보조 글이 있으면 두 줄 높이(text), 없으면 sm */
    size?: AvatarSize;
};
/** 아바타 + 이름 + 보조 — 이름은 글로 한 번만 읽힌다 */
export declare function Person({ name, src, description, size, ...rest }: PersonProps): import("react").JSX.Element;
