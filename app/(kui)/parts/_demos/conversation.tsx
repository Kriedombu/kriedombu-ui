"use client"

import { Conversation, Prose } from "kriedombu-ui"

import { EN60, Section } from "./_section"

export default function ConversationDemo() {
  return (
    <>
      <Section id="basic" title="질문 · 답">
        <Conversation data-testid="basic" label="AI에게 묻기">
          <Conversation.Message data-testid="q" align="end" author="나">
            지난달 가장 많이 팔린 상품은 무엇입니까?
          </Conversation.Message>
          <Conversation.Message data-testid="a" align="start" author="도우미">
            <Prose>
              <p>지난달 가장 많이 팔린 상품은 사과 5kg 상자입니다.</p>
              <ul>
                <li>판매 1,240개</li>
                <li>매출 3,720만 원</li>
              </ul>
            </Prose>
          </Conversation.Message>
          <Conversation.Message
            data-testid="wait"
            align="start"
            author="도우미"
            isPending
          />
        </Conversation>
      </Section>
      <Section id="author" title="보낸 이를 보임 — 여럿이 말하는 대화">
        <Conversation data-testid="shown" label="문의 내역">
          <Conversation.Message
            data-testid="shown-q"
            align="end"
            author="김지은"
            isAuthorVisible
          >
            배송이 언제 시작됩니까?
          </Conversation.Message>
          <Conversation.Message
            data-testid="shown-a"
            align="start"
            author="상담원 박서준"
            isAuthorVisible
          >
            내일 오전에 출고합니다.
          </Conversation.Message>
          <Conversation.Message
            data-testid="own-wait"
            align="start"
            author="상담원 박서준"
            isPending
            pendingLabel="상담원이 답을 쓰는 중입니다"
          />
        </Conversation>
      </Section>
      <Section id="long" title="긴 글 · 좁은 칸">
        <div data-testid="narrow" style={{ maxWidth: 320 }}>
          <Conversation data-testid="long" label="긴 대화">
            <Conversation.Message data-testid="long-q" align="end" author="나">
              {EN60}
            </Conversation.Message>
            <Conversation.Message
              data-testid="long-a"
              align="start"
              author="도우미"
            >
              {`${EN60} ${EN60}`}
            </Conversation.Message>
            <Conversation.Message data-testid="short" align="end" author="나">
              네
            </Conversation.Message>
          </Conversation>
        </div>
      </Section>
    </>
  )
}
