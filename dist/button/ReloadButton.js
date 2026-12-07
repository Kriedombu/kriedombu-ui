"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { Button } from "./Button.js";
/**
 * 화면 새로고침 — 지금 주소(질의 · 조각 그대로)의 문서를 다시 연다(window.location.reload() — JS 묶음 · 클라이언트 상태도 새로).
 * 동작이라 단추다 — 링크로 그리지 않는다(Carbon Link 「Do not use links for actions」 · WAI-ARIA APG Button · 결정 161 G11-1 · 2).
 * 글 「화면 새로고침」 · 테두리 꼴 · 하는 일은 시스템이 정한다(G11-4 · 5). 서버 화면만 다시 받을 때는 router.refresh(useListQuery · BackForwardRefresh)
 */
export function ReloadButton({ size = "md", ...rest }) {
    const copy = useCopy();
    return (_jsx(Button, { ...domProps(rest, "reload-button"), variant: "outline", size: size, onPress: () => window.location.reload(), children: copy.command.refresh }));
}
