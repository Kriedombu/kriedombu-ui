import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 비활성 이유 — 버튼 그룹 아래 보이는 글(보통 대비 · 흐리지 않음 — WCAG 1.4.3은 비활성 컴포넌트만 뺌) · 버튼이 aria-describedby로 잇는다.
// 버튼은 흐린 채(aria-disabled · data-blocked) 포커스를 받고 이유와 함께 읽힌다 — 툴팁은 비활성 버튼에 뜨지 않음(Atlassian · APG).
// 쓰는 곳: 페이지 템플릿의 주요 액션(page-head) · 57 FormDialog의 저장(isSubmitDisabled + disabledReason) · 56 ConfirmDialog의 확인(isConfirmDisabled + disabledReason). 안쪽 도우미 — 내보내지 않음
import { useId } from "react";
export function WithReason({ reason, render, slot = "page-action-reason", }) {
    const id = useId();
    return (_jsxs("span", { className: "kui-page-reason-wrap", children: [render(id), _jsx("span", { id: id, className: "kui-page-reason", "data-slot": slot, children: reason })] }));
}
