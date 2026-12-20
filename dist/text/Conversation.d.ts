import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type ConversationProps = DomProps & {
    /** 목록 이름(role="log"의 aria-label) — 예 「AI에게 묻기」 */
    label: string;
    /** ConversationMessage 여럿 — 오래된 말이 위 */
    children: ReactNode;
};
export type ConversationMessageProps = DomProps & {
    /** end = 내 말(질문 · 끝 쪽) · start = 상대 말(답 · 시작 쪽) */
    align: "start" | "end";
    /** 보낸 이 — 말 앞에 숨은 글로 읽힌다(예 「나」 · 「도우미」) */
    author: string;
    /** 보낸 이를 버블 위에 보인다(여럿이 말하는 대화) */
    isAuthorVisible?: boolean;
    /** 답을 만드는 중 — 내용 대신 점 표시와 글(pendingLabel · 기본 conversation.pending) */
    isPending?: boolean;
    pendingLabel?: string;
    /** 말 내용 — 글 · Prose · 목록 */
    children?: ReactNode;
};
/** 대화 — 버블 목록(role="log") */
declare function ConversationBase({ label, children, ...rest }: ConversationProps): import("react").JSX.Element;
/** 대화의 말 하나 */
export declare function ConversationMessage({ align, author, isAuthorVisible, isPending, pendingLabel, children, ...rest }: ConversationMessageProps): import("react").JSX.Element;
/** 대화 — `Conversation.Message`로도 쓴다(서버 컴포넌트에서는 이름 `ConversationMessage`로 import) */
export declare const Conversation: typeof ConversationBase & {
    Message: typeof ConversationMessage;
};
export {};
