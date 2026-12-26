"use client"

import { Field, FormPage, Panel } from "kriedombu-ui"

import { Section } from "./_section"

function Basic() {
  return (
    <Panel title="기본 정보" headingLevel={2}>
      <Field label="상품 이름" name="name" width="half" />
      <Field label="상품 코드" name="code" width="quarter" />
    </Panel>
  )
}
function Sale() {
  return (
    <Panel title="판매 설정" headingLevel={2} data-testid="fp-sale">
      <Field label="판매가" name="price" width="half" />
    </Panel>
  )
}
const page = {
  header: {
    title: "상품 등록",
    description: "새 상품을 등록합니다.",
    parentLink: { href: "/parts/form-page?from=list", label: "상품 목록" },
  },
  secondaryActions: [{ label: "취소", href: "/parts/form-page?at=cancel" }],
  primaryAction: { label: "저장", type: "submit" },
} as const

export default function FormPageDemo() {
  return (
    <>
      <Section
        id="two"
        title="두 열(two · 기본) — 헤더 오른쪽 [취소][저장] · 본문 + 사이드 영역 320 · 사이드 영역 sticky(asideSticky)"
        note="폼 요소(<form>)는 앱이 템플릿 밖을 감싼다 — 주요 액션 type submit이 그 폼을 제출. 사이드 영역은 두 열에서 헤더 아래 --sec에 붙음(한 열 one은 받지 않음)"
      >
        <form
          aria-label="상품 등록 두 열"
          method="dialog"
          onSubmit={(e) => e.preventDefault()}
        >
          <FormPage data-testid="fp-two" {...page} asideSticky aside={<Sale />}>
            <Basic />
          </FormPage>
        </form>
      </Section>
      <Section
        id="one"
        title="한 열(one) — 최대 560 · 버튼는 맨 아래(보조 왼쪽 · 주 오른쪽)"
      >
        <form
          aria-label="상품 등록 한 열"
          method="dialog"
          onSubmit={(e) => e.preventDefault()}
        >
          <FormPage
            data-testid="fp-one"
            {...page}
            layout="one"
            aside={<Sale />}
          >
            <Basic />
          </FormPage>
        </form>
      </Section>
      <Section id="center" title="한 열 가운데(align center) — 웹 주문서">
        <form
          aria-label="주문서"
          method="dialog"
          onSubmit={(e) => e.preventDefault()}
        >
          <FormPage
            data-testid="fp-center"
            width="wide"
            layout="one"
            align="center"
            header={{ title: "주문서", "data-testid": "fp-center-head" }}
            primaryAction={{ label: "주문하기", type: "submit" }}
          >
            <Basic />
          </FormPage>
        </form>
      </Section>
      <Section
        id="band"
        title="밴드 헤더(header.band) · 한 열 가운데 — 밴드 안 헤더도 본문 열(560)과 같은 위치 · 버튼은 맨 아래 그대로"
      >
        <form
          aria-label="견적 요청"
          method="dialog"
          onSubmit={(e) => e.preventDefault()}
        >
          <FormPage
            data-testid="fp-band"
            width="wide"
            layout="one"
            align="center"
            header={{
              title: "견적 요청",
              band: true,
              description: "수량과 배송지를 적으면 영업일 하루 안에 답합니다.",
            }}
            primaryAction={{ label: "보내기", type: "submit" }}
          >
            <Basic />
          </FormPage>
        </form>
      </Section>
    </>
  )
}
