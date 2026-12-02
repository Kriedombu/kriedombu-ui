// 굳힌 테마 넷 — 값은 docs/명세/테마-값.json(잰 것 걸림 0)과 같다(scripts/check-theme.mts가 대조한다)
import type { Roles } from "./generate.ts"
import values from "./darren-values.json" with { type: "json" }
import { placeholderRoles } from "./placeholder.ts"

const extra = {
  light: {
    "empty-border": "#8d8d8d",
    backdrop: "rgb(0 0 0 / 0.5)",
    "overlay-shadow":
      "0 2px 8px 0 rgba(0, 0, 0, 0.06), 0 -6px 12px 0 rgba(0, 0, 0, 0.03), 0 14px 28px 0 rgba(0, 0, 0, 0.08)",
    ...placeholderRoles("light"),
  },
  dark: {
    "empty-border": "#6e6e6e",
    backdrop: "rgb(0 0 0 / 0.6)",
    "overlay-shadow": "0 0 1px 0 rgba(255, 255, 255, 0.3) inset",
    ...placeholderRoles("dark"),
  },
}
const v = values as Record<string, Roles>

export const darrenWeb = {
  light: { ...v["web-light"], ...extra.light },
  dark: { ...v["web-dark"], ...extra.dark },
  radius: "up" as const,
}
export const darrenAdmin = {
  light: { ...v["admin-light"], ...extra.light },
  dark: { ...v["admin-dark"], ...extra.dark },
  radius: "base" as const,
}
