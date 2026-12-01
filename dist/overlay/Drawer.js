"use client";
import { jsx as _jsx } from "react/jsx-runtime";
// 58 서랍 — 화면 옆에서 나오는 판. 좁은 폭의 필터 · 메뉴
import { Sheet } from "./sheet.js";
export function Drawer({ placement = "left", size = "panel", ...props }) {
    return _jsx(Sheet, { ...props, slot: "drawer", placement: placement, size: size });
}
