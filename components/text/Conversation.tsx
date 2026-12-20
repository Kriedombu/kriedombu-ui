"use client"

// 122 대화 — 질문 · 답이 쌓이는 버블 목록(AI에게 묻는 드로어 · 문의 내역). 내 말(align="end")은 끝 쪽 · 상대 말(align="start")은 시작 쪽
// (Carbon AI Chat 「A response sits at the start of the column; a request sits at the end」 · Ant Design X Bubble placement)
// - 목록은 role="log"(W3C WCAG 2.2 예제 aria-role-log — 새 말이 붙으면 스크린 리더가 읽는다 · log는 aria-live polite가 암묵)
// - 말마다 보낸 이를 말 앞에 숨은 글로 둔다(Fluent ChatMessage — 이어 붙은 말의 author를 시각적으로만 숨겨 늘 읽힘). isAuthorVisible이면 버블 위에 보인다
// - 버블 최대 너비 80%(AI 채팅 버블 컴포넌트의 흔한 값 「up to 80% of the container width」) · 말하는 쪽 위 radius만 각지게(Carbon 사용자 버블 border-start-end-radius 0 · Ant Bubble corner)
// - 답을 만드는 중(isPending)은 그 말에 aria-busy + 점 표시와 글(MUI X Chat 스트리밍 중인 메시지 aria-busy)
import type { ReactNode } from "react"

import { BusyDot } from "../button/BusyMark.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"

export type ConversationProps = DomProps & {
  /** 목록 이름(role="log"의 aria-label) — 예 「AI에게 묻기」 */
  label: string
  /** ConversationMessage 여럿 — 오래된 말이 위 */
  children: ReactNode
}

export type ConversationMessageProps = DomProps & {
  /** end = 내 말(질문 · 끝 쪽) · start = 상대 말(답 · 시작 쪽) */
  align: "start" | "end"
  /** 보낸 이 — 말 앞에 숨은 글로 읽힌다(예 「나」 · 「도우미」) */
  author: string
  /** 보낸 이를 버블 위에 보인다(여럿이 말하는 대화) */
  isAuthorVisible?: boolean
  /** 답을 만드는 중 — 내용 대신 점 표시와 글(pendingLabel · 기본 conversation.pending) */
  isPending?: boolean
  pendingLabel?: string
  /** 말 내용 — 글 · Prose · 목록 */
  children?: ReactNode
}

/** 대화 — 버블 목록(role="log") */
function ConversationBase({ label, children, ...rest }: ConversationProps) {
  return (
    <div
      {...domProps(rest, "conversation")}
      role="log"
      aria-label={label}
      className="kui-conversation"
    >
      {children}
    </div>
  )
}

/** 대화의 말 하나 */
export function ConversationMessage({
  align,
  author,
  isAuthorVisible = false,
  isPending = false,
  pendingLabel,
  children,
  ...rest
}: ConversationMessageProps) {
  const copy = useCopy().conversation
  return (
    <div
      {...domProps(rest, "conversation-message")}
      aria-busy={isPending || undefined}
      data-align={align}
      className="kui-msg"
    >
      {isAuthorVisible ? (
        <p className="kui-msg-author">{author}</p>
      ) : (
        <span className="kui-sr-only">{author}</span>
      )}
      <div className="kui-msg-bubble">
        {isPending ? (
          <span className="kui-msg-pending">
            <BusyDot />
            <span>{pendingLabel ?? copy.pending}</span>
          </span>
        ) : (
          children
        )}
      </div>
    </div>
  )
}

/** 대화 — `Conversation.Message`로도 쓴다(서버 컴포넌트에서는 이름 `ConversationMessage`로 import) */
export const Conversation = Object.assign(ConversationBase, {
  Message: ConversationMessage,
})
