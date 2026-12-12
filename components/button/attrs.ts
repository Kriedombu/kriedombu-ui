import type { ButtonProps } from "./Button.tsx"

/** 버튼 모양의 속성 — 버튼 · 링크 버튼 · 아이콘 버튼이 함께 쓴다 */
export const buttonAttrs = ({
  variant = "primary",
  tone,
  size = "md",
  fullWidth = false,
  isIconOnly = false,
}: Pick<ButtonProps, "variant" | "tone" | "size" | "fullWidth"> & {
  isIconOnly?: boolean
}) => ({
  "data-variant": variant,
  "data-tone": tone,
  "data-size": size,
  "data-full": fullWidth === true ? "" : fullWidth || undefined,
  "data-icon-only": isIconOnly ? "" : undefined,
})
