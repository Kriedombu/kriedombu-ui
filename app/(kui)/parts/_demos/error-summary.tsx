"use client"

import { useRef, useState } from "react"
import { Button, ErrorSummary } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const FIELDS = [
  ["name", "상품명", "입력해 주십시오."],
  ["kind", "분류", "선택해 주십시오."],
  ["date", "납품일", "날짜를 모두 입력해 주십시오."],
  ["photo", "사진", "한 장 이상 등록해 주십시오."],
] as const
type Key = (typeof FIELDS)[number][0]

/** 많은 필드의 폼 — 필드 컴포넌트(13-20)가 닫히기 전이라 같은 표시(data-slot · data-invalid · data-focus-target)를 단 필드로 */
function Form() {
  const summary = useRef<HTMLDivElement>(null)
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({})
  const items = FIELDS.filter(([k]) => errors[k]).map(([k, label]) => ({
    key: k,
    label,
    message: errors[k] ?? "",
    href: `#f-${k}`,
  }))
  const fix = (k: Key) => setErrors((e) => ({ ...e, [k]: undefined }))
  const field = (k: Key) => ({
    "data-slot": "demo-field",
    "data-invalid": errors[k] ? "" : undefined,
    className: "demo-col",
  })
  return (
    <form
      noValidate
      aria-label="상품 등록"
      className="demo-col"
      data-testid="form"
      onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        const bad: Partial<Record<Key, string>> = {}
        for (const [k, , text] of FIELDS) {
          const v = data.get(k)
          if (!v || (v instanceof File && !v.name)) bad[k] = text
        }
        setErrors(bad)
        if (Object.keys(bad).length)
          requestAnimationFrame(() => summary.current?.focus())
      }}
    >
      <ErrorSummary ref={summary} items={items} data-testid="summary" />
      <Button type="submit" data-testid="submit">
        저장
      </Button>
      <div style={{ height: 1200 }} />
      <div {...field("name")}>
        <label htmlFor="f-name">상품명</label>
        <input
          id="f-name"
          name="name"
          className="w-full border px-2 py-1"
          onChange={() => fix("name")}
        />
      </div>
      <div {...field("kind")} id="f-kind">
        <span id="f-kind-label">분류</span>
        <input type="hidden" name="kind" value="" />
        <button
          type="button"
          data-focus-target=""
          data-testid="kind-button"
          id="kind-button"
          // 이름 = 라벨 + 보이는 글(「분류 선택해 주십시오」 — 이름이 보이는 글을 담음 · WCAG 2.5.3)
          aria-labelledby="f-kind-label kind-button"
          className="border px-2 py-1"
          onClick={() => fix("kind")}
        >
          선택해 주십시오
        </button>
      </div>
      <div
        {...field("date")}
        id="f-date"
        role="group"
        aria-labelledby="f-date-label"
      >
        <span id="f-date-label">납품일</span>
        <input
          type="text"
          name="date"
          aria-label="연도"
          data-testid="date-year"
          className="w-full border px-2 py-1"
          onChange={() => fix("date")}
        />
      </div>
      <div {...field("photo")}>
        <label htmlFor="f-photo">사진</label>
        <input
          id="f-photo"
          name="photo"
          type="file"
          className="min-h-6 w-full min-w-0"
          onChange={() => fix("photo")}
        />
      </div>
      <div style={{ height: 900 }} />
    </form>
  )
}

const many = (n: number) =>
  Array.from({ length: n }, (_, i) => ({
    key: String(i),
    label: `칸 ${i + 1}`,
    message: "입력해 주십시오.",
    href: "#static-name",
  }))

export default function ErrorSummaryDemo() {
  const [gone, setGone] = useState("")
  const [goes, setGoes] = useState(0)
  const [header, setHeader] = useState(false)
  return (
    <>
      {header && (
        <div
          data-testid="header"
          style={{
            position: "fixed",
            insetInline: 0,
            top: 0,
            height: 64,
            background: "var(--surface)",
            borderBottom: "1px solid var(--border)",
            zIndex: 40,
          }}
        />
      )}
      <Section
        id="static"
        title="처음부터 그려진 것(자바스크립트 없이도 필드로)"
      >
        <ErrorSummary
          data-testid="static"
          items={[
            {
              key: "name",
              label: "담당자 이름",
              message: "입력해 주십시오.",
              href: "#static-name",
            },
          ]}
        />
        <Button
          variant="outline"
          data-testid="toggle-header"
          onPress={() => setHeader((v) => !v)}
        >
          고정 헤더
        </Button>
      </Section>
      <Section id="go" title="onGo · 앱의 글">
        <ErrorSummary
          data-testid="go"
          title="담당자 정보를 확인해 주십시오"
          hint="항목을 누르면 옮겨 갑니다."
          onGo={(k) => {
            setGone(k)
            setGoes((n) => n + 1)
          }}
          items={[
            {
              key: "tel",
              label: "전화",
              message: "0으로 시작하는 번호를 입력해 주십시오.",
              href: "#static-name",
            },
          ]}
        />
        <TestOut data-testid="gone">{gone}</TestOut>
        <TestOut data-testid="goes">{goes}</TestOut>
      </Section>
      <Section id="form" title="제출 → 요약 → 필드">
        <Form />
      </Section>
      <Section id="target" title="앵커의 필드">
        <label htmlFor="static-name">담당자 이름</label>
        <input id="static-name" className="w-full border px-2 py-1" />
      </Section>
      <Section id="count" title="0 · 1 · 99 · 100">
        {[0, 1, 99, 100].map((n) => (
          <div key={n} data-testid={`n-${n}`}>
            <ErrorSummary items={many(n)} />
          </div>
        ))}
      </Section>
      <Section id="long" title="긴 글">
        <ErrorSummary
          items={[
            { key: "k", label: KO60, message: KO60, href: "#static-name" },
            { key: "e", label: EN60, message: EN60, href: "#static-name" },
          ]}
        />
      </Section>
    </>
  )
}
