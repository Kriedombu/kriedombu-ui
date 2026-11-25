// 굳힌 테마 넷 — 값은 docs/명세/테마-값.json(잰 것 걸림 0)과 같다(scripts/check-theme.mts가 대조한다)
import type { Roles } from "./generate.ts"
import values from "./darren-values.json" with { type: "json" }

const extra = {
  light: {
    "empty-border": "#8d8d8d",
    backdrop: "rgb(0 0 0 / 0.5)",
    "overlay-shadow": "rgb(0 0 0 / 0.12)",
  },
  dark: {
    "empty-border": "#6e6e6e",
    backdrop: "rgb(0 0 0 / 0.6)",
    "overlay-shadow": "rgb(0 0 0 / 0.5)",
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
