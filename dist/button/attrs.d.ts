import type { ButtonProps } from "./Button.tsx";
/** 단추 모양의 속성 — 단추 · 링크 단추 · 아이콘 단추가 함께 쓴다 */
export declare const buttonAttrs: ({ variant, tone, size, fullWidth, isIconOnly, }: Pick<ButtonProps, "variant" | "tone" | "size" | "fullWidth"> & {
    isIconOnly?: boolean;
}) => {
    "data-variant": import("./Button.tsx").ButtonVariant;
    "data-tone": "danger" | undefined;
    "data-size": import("./Button.tsx").ButtonSize;
    "data-full": string | undefined;
    "data-icon-only": string | undefined;
};
