"use client"

import { useRef } from "react"
import {
  AppLink,
  AriaRouter,
  Button,
  ButtonLink,
  DateField,
  Menu,
  useLeaveGuard,
} from "kriedombu-ui"

import { DemoField } from "./_field"
import { Section } from "./_section"

const LINK = { display: "inline-block", minHeight: 24 }

/** 주소 있는 메뉴 — press가 클릭보다 먼저인 링크 */
function MoveMenu({ id }: { id: string }) {
  return (
    <Menu
      trigger={
        <Button variant="outline" data-testid={id}>
          이동 메뉴
        </Button>
      }
      label="이동 메뉴"
      sections={[
        {
          id: "go",
          items: [
            { id: "mark", label: "표시 데모로", href: "/parts/mark" },
            {
              id: "same",
              label: "조건 붙여 머묾",
              href: "/parts/aria-router?from=menu",
            },
          ],
        },
      ]}
    />
  )
}

/** 적던 글이 있는 폼 — 이탈 확인(61)이 링크 · 메뉴 이동을 막는다 */
function DirtyForm() {
  const form = useRef<HTMLFormElement>(null)
  useLeaveGuard({ formRef: form, fields: ["router-memo"] })
  return (
    <form
      ref={form}
      className="demo-col"
      data-testid="dirty"
      onSubmit={(e) => e.preventDefault()}
    >
      <DemoField label="요청 사항" name="router-memo" />
      <div className="demo-row">
        <MoveMenu id="dirty-menu" />
        <AppLink href="/parts/mark" style={LINK} data-testid="dirty-link">
          표시 데모
        </AppLink>
      </div>
    </form>
  )
}

export default function AriaRouterDemo() {
  return (
    <>
      <Section id="links" title="앱의 이동으로 잇는 링크">
        <div className="demo-row">
          <MoveMenu id="menu" />
          <AppLink href="/parts/mark" style={LINK} data-testid="inner">
            안쪽 글 링크
          </AppLink>
          <ButtonLink
            href="/parts/mark"
            variant="outline"
            data-testid="button-link"
          >
            링크 버튼
          </ButtonLink>
          <AppLink
            href="/parts/mark"
            target="_blank"
            style={LINK}
            data-testid="new-tab"
          >
            새 탭 링크
          </AppLink>
          <AppLink href="https://example.com/" style={LINK} data-testid="out">
            바깥 링크
          </AppLink>
        </div>
      </Section>
      <Section id="plain" title="링크 컴포넌트를 주지 않은 앱">
        <AriaRouter
          navigate={(href) => {
            location.assign(href)
          }}
        >
          <div className="demo-row">
            <AppLink href="/parts/mark" style={LINK} data-testid="plain">
              문서를 새로 부르는 링크
            </AppLink>
          </div>
        </AriaRouter>
      </Section>
      <Section id="guard" title="적던 글이 있을 때">
        <DirtyForm />
      </Section>
      <Section id="locale" title="로캘 — 브라우저 언어와 상관없이 한국어">
        <DateField
          data-testid="date"
          label="납품일"
          defaultValue="2026-11-25"
        />
      </Section>
    </>
  )
}
