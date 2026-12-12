"use client"

import { useState } from "react"
import { Button, Scope, Select, SortMenu } from "kriedombu-ui"
import { focusFirstError } from "kriedombu-ui/app"

import { EchoForm } from "./_echo-form"
import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const CITY = [
  { value: "seoul", label: "서울" },
  { value: "busan", label: "부산" },
  { value: "daegu", label: "대구", isDisabled: true },
  { value: "incheon", label: "인천" },
  { value: "gwangju", label: "광주" },
]
const SORT = [
  { value: "new", label: "최신순" },
  { value: "low", label: "낮은 가격순" },
  { value: "high", label: "높은 가격순" },
]
const MANY = Array.from({ length: 200 }, (_, i) => ({
  value: `v${i + 1}`,
  label: `${i + 1}번 거래처`,
}))
const LONG = [
  { value: "ko", label: KO60 },
  { value: "en", label: EN60 },
]

export default function SelectDemo() {
  const [city, setCity] = useState<string | null>(null)
  const [n, setN] = useState(0)
  const [inco, setInco] = useState<string | null>(null)
  const [last, setLast] = useState("")
  const [buyer, setBuyer] = useState<string | null>(null)
  const [err, setErr] = useState(false)
  const [sort, setSort] = useState("new")
  const [sortN, setSortN] = useState(0)
  return (
    <>
      <Section id="base" title="빈 값에서 시작">
        <Select
          data-testid="base"
          label="도시"
          options={CITY}
          value={city}
          onChange={(v) => {
            setCity(v)
            setN((c) => c + 1)
          }}
          description="출고지를 정합니다."
        />
        <div className="demo-row">
          <TestOut data-testid="base-value">{city ?? "null"}</TestOut>
          <TestOut data-testid="base-count">{n}</TestOut>
          <Button variant="outline" data-testid="after">
            다음 필드
          </Button>
        </div>
      </Section>
      <Section id="empty-option" title="「정하지 않음」">
        <Select
          data-testid="inco"
          label="인코텀즈"
          emptyOption="정하지 않음"
          options={[
            { value: "fob", label: "FOB" },
            { value: "cif", label: "CIF" },
          ]}
          value={inco}
          onChange={(v) => {
            setInco(v)
            setLast(v === null ? "null" : v)
          }}
          description="나중에 바꿀 수 있습니다."
        />
        <TestOut data-testid="inco-last">{last}</TestOut>
      </Section>
      <Section id="required" title="라벨 숨김 · 필수 · 거절">
        <form
          noValidate
          className="demo-col"
          data-testid="req-form"
          onSubmit={(e) => {
            e.preventDefault()
            const form = e.currentTarget
            setErr(!buyer)
            if (!buyer) requestAnimationFrame(() => focusFirstError(form))
          }}
        >
          <Select
            data-testid="req"
            label="바이어"
            isLabelHidden
            isRequired
            options={[
              { value: "gaon", label: "가온 무역" },
              { value: "hanbit", label: "한빛 상사" },
            ]}
            value={buyer}
            onChange={(v) => {
              setBuyer(v)
              setErr(false)
            }}
            description="신용장을 보낼 곳입니다."
            errorMessage={err && "바이어를 선택해 주십시오."}
          />
          <div className="demo-row">
            <Button type="submit">저장</Button>
          </div>
        </form>
        <Select data-testid="star" label="국가" isRequired options={CITY} />
        <Select
          data-testid="aria"
          aria-label="라벨 없는 필드"
          isRequired
          options={CITY}
        />
      </Section>
      <Section id="states" title="읽기 전용 · 저장 중 · 비활성 · 주의 · 오류">
        <div className="demo-col">
          <Select
            data-testid="ro"
            label="읽기 전용"
            isReadOnly
            defaultValue="seoul"
            options={CITY}
          />
          <Select
            data-testid="ro-bad"
            label="읽기 전용 + 오류"
            isReadOnly
            errorMessage="쓸 수 없는 도시입니다."
            defaultValue="seoul"
            options={CITY}
          />
          <Select
            data-testid="pend"
            label="저장 중"
            isPending
            defaultValue="seoul"
            options={CITY}
          />
          <Select
            data-testid="dis"
            label="비활성"
            isDisabled
            defaultValue="seoul"
            description="관리자만 바꿉니다."
            options={CITY}
          />
          <Select
            data-testid="warn"
            label="주의"
            warningMessage="배송이 늦어질 수 있습니다."
            defaultValue="busan"
            options={CITY}
          />
          <Select
            data-testid="inv"
            label="오류"
            isInvalid
            defaultValue="busan"
            options={CITY}
          />
        </div>
      </Section>
      <Section id="many" title="보기 0 · 1 · 200 · 없는 값">
        <div className="demo-col">
          <Select data-testid="none" label="보기 없음" options={[]} />
          <Select
            label="보기 하나"
            options={[{ value: "a", label: "하나뿐" }]}
          />
          <Select data-testid="many" label="보기 200" options={MANY} />
          <Select
            data-testid="ghost"
            label="보기에 없는 값"
            value="gone"
            options={CITY}
          />
        </div>
      </Section>
      <Section id="long" title="긴 글 — 잘리면 툴팁 · 패널은 줄바꿈">
        <div className="demo-box" style={{ width: 240, maxWidth: "100%" }}>
          <Select
            data-testid="long"
            label={KO60}
            defaultValue="ko"
            options={LONG}
            errorMessage={EN60}
          />
        </div>
      </Section>
      <Section id="row" title="한 줄의 버튼과 같은 높이 · 글 길이 너비">
        <div className="demo-row" data-align-row="">
          <Select
            data-testid="fit"
            aria-label="도시"
            width="fit"
            defaultValue="seoul"
            options={CITY}
          />
          <Button data-testid="btn">조회</Button>
        </div>
      </Section>
      <Section id="sort" title="정렬">
        <div className="demo-row">
          <SortMenu
            data-testid="sort"
            options={SORT}
            value={sort}
            onChange={(v) => {
              setSort(v)
              setSortN((c) => c + 1)
            }}
          />
          <TestOut data-testid="sort-count">{sortN}</TestOut>
        </div>
        <div className="demo-row" data-height="chip">
          <SortMenu data-testid="sort-chip" options={SORT} defaultValue="low" />
          <Select
            data-testid="fit-chip"
            aria-label="칩 옆 도시"
            width="fit"
            defaultValue="seoul"
            options={CITY}
          />
        </div>
        <div className="demo-row">
          <SortMenu data-testid="sort-none" options={SORT} />
          <SortMenu options={SORT} defaultValue="new" isDisabled />
        </div>
        <p data-testid="below">아래 글</p>
      </Section>
      <Section id="scope" title="스코프의 밀도를 물려받는 패널">
        <Scope density="roomy">
          <Select data-testid="roomy" label="넉넉" options={CITY} />
          <SortMenu
            data-testid="sort-roomy"
            options={SORT}
            defaultValue="new"
          />
        </Scope>
      </Section>
      <Section id="form" title="폼 값">
        <EchoForm id="echo">
          <Select
            data-testid="f"
            label="도시"
            name="city"
            defaultValue="busan"
            options={CITY}
          />
          <Select
            data-testid="f-empty"
            label="인코텀즈"
            name="inco"
            emptyOption="정하지 않음"
            options={[{ value: "fob", label: "FOB" }]}
          />
        </EchoForm>
        <EchoForm id="echo-action" isAction>
          <Select
            label="도시(폼 동작)"
            name="city"
            defaultValue="incheon"
            options={CITY}
          />
        </EchoForm>
      </Section>
    </>
  )
}
