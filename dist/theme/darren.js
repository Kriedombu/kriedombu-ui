import values from "./darren-values.json" with { type: "json" };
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
export const darrenWeb = {
    light: { ...v["web-light"], ...extra.light },
    dark: { ...v["web-dark"], ...extra.dark },
    radius: "up",
};
export const darrenAdmin = {
    light: { ...v["admin-light"], ...extra.light },
    dark: { ...v["admin-dark"], ...extra.dark },
    radius: "base",
};
