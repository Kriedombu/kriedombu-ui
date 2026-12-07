import values from "./darren-values.json" with { type: "json" };
import { inverseRoles } from "./inverse.js";
import { placeholderRoles } from "./placeholder.js";
const extra = {
    light: {
        "empty-border": "#8d8d8d",
        backdrop: "rgb(0 0 0 / 0.5)",
        "overlay-shadow": "0 2px 8px 0 rgba(0, 0, 0, 0.06), 0 -6px 12px 0 rgba(0, 0, 0, 0.03), 0 14px 28px 0 rgba(0, 0, 0, 0.08)",
        ...placeholderRoles("light"),
    },
    dark: {
        "empty-border": "#6e6e6e",
        backdrop: "rgb(0 0 0 / 0.6)",
        "overlay-shadow": "0 0 1px 0 rgba(255, 255, 255, 0.3) inset",
        ...placeholderRoles("dark"),
    },
};
const v = values;
// 반전 판(G12-5)은 같은 굳힌 테마 두 모드의 값에서 고른다 — 뽑은 테마와 같은 규칙(inverse.ts)
const pair = (name) => ({
    light: {
        ...v[`${name}-light`],
        ...extra.light,
        ...inverseRoles("light", v[`${name}-light`], v[`${name}-dark`]),
    },
    dark: {
        ...v[`${name}-dark`],
        ...extra.dark,
        ...inverseRoles("dark", v[`${name}-dark`], v[`${name}-light`]),
    },
});
export const darrenWeb = { ...pair("web"), radius: "up" };
export const darrenAdmin = { ...pair("admin"), radius: "base" };
