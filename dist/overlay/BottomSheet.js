"use client";
import { jsx as _jsx } from "react/jsx-runtime";
// 59 bottom sheet — 좁은 너비에서 아래에서 올라오는 패널. 손잡이와 × 둘 다(05 50-9)
import { Sheet } from "./sheet.js";
export function BottomSheet({ hasHandle = true, ...props }) {
    return (_jsx(Sheet, { ...props, slot: "bottom-sheet", placement: "bottom", hasHandle: hasHandle }));
}
