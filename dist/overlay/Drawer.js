"use client";
import { jsx as _jsx } from "react/jsx-runtime";
// 58 드로어 — 화면 옆이나 위에서 나오는 패널. 좁은 너비의 필터 · 메뉴 · 헤더 검색(위)
// 위(placement="top"): 헤더에서 내려오는 검색. 새 컴포넌트가 아니라 같은 드로어의 위치 하나 —
//   HeroUI Drawer placement · MUI Drawer anchor · Chakra Drawer placement가 모두 한 컴포넌트의 네 위치(top · right · bottom · left).
//   아래 위치는 손잡이가 붙는 59 BottomSheet가 맡는다. 동작은 같은 모달(APG Dialog (Modal) — Esc · 바깥 · ×로 닫힘 · 안에서만 Tab)
import { Sheet } from "./sheet.js";
export function Drawer({ placement = "left", size = "panel", ...props }) {
    return (_jsx(Sheet, { ...props, slot: "drawer", placement: placement, size: placement === "top" ? undefined : size }));
}
