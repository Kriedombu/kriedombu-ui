"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { BusyDot } from "../button/BusyMark.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
/** 대화 — 버블 목록(role="log") */
function ConversationBase({ label, children, ...rest }) {
    return (_jsx("div", { ...domProps(rest, "conversation"), role: "log", "aria-label": label, className: "kui-conversation", children: children }));
}
/** 대화의 말 하나 */
export function ConversationMessage({ align, author, isAuthorVisible = false, isPending = false, pendingLabel, children, ...rest }) {
    const copy = useCopy().conversation;
    return (_jsxs("div", { ...domProps(rest, "conversation-message"), "aria-busy": isPending || undefined, "data-align": align, className: "kui-msg", children: [isAuthorVisible ? (_jsx("p", { className: "kui-msg-author", children: author })) : (_jsx("span", { className: "kui-sr-only", children: author })), _jsx("div", { className: "kui-msg-bubble", children: isPending ? (_jsxs("span", { className: "kui-msg-pending", children: [_jsx(BusyDot, {}), _jsx("span", { children: pendingLabel ?? copy.pending })] })) : (children) })] }));
}
/** 대화 — `Conversation.Message`로도 쓴다(서버 컴포넌트에서는 이름 `ConversationMessage`로 import) */
export const Conversation = Object.assign(ConversationBase, {
    Message: ConversationMessage,
});
