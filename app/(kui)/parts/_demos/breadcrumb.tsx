"use client"

import { useState } from "react"
import { Breadcrumb, Button, SetCrumb } from "kriedombu-ui"

import { KO60, Section } from "./_section"

const NAME28 = "가나다라마바사아자차카타파하가나다라마바사아자차카타파하" // 28자
const NAME29 = `${NAME28}하`

export default function BreadcrumbDemo() {
  const [crumb, setCrumb] = useState(false)
  const [crumb2, setCrumb2] = useState(false)
  return (
    <>
      <Section id="page" title="본문 위(page)">
        <Breadcrumb
          data-testid="page"
          items={[
            { label: "홈", href: "/parts/breadcrumb?at=home" },
            { label: "상품", href: "/parts/button" },
            { label: "다크 로스트 원두 1kg" },
          ]}
        />
      </Section>
      <Section id="sample" title="시안 76과 같은 항목 — 주문 › OR-1124-03">
        <Breadcrumb
          data-testid="sample-page"
          items={[
            { label: "주문", href: "/parts/breadcrumb?at=list" },
            { label: "OR-1124-03" },
          ]}
        />
      </Section>
      <Section id="bar" title="상단 바(bar) — 28 · 29자">
        <div className="demo-col">
          <div className="demo-box" style={{ display: "flex" }}>
            <Breadcrumb
              data-testid="bar28"
              placement="bar"
              items={[
                { label: "홈", href: "/parts/breadcrumb?at=home" },
                { label: "거래처", href: "/parts/breadcrumb?at=list" },
                { label: NAME28 },
              ]}
            />
          </div>
          <div className="demo-box" style={{ display: "flex" }}>
            <Breadcrumb
              data-testid="bar29"
              placement="bar"
              items={[
                { label: "홈", href: "/parts/breadcrumb?at=home" },
                { label: "거래처", href: "/parts/breadcrumb?at=list" },
                { label: NAME29 },
              ]}
            />
          </div>
        </div>
      </Section>
      <Section id="narrow" title="상단 바 360 · 320">
        <div className="demo-scroll" data-scroll-x="">
          {[360, 320].map((w) => (
            <div
              key={w}
              className="demo-box"
              style={{ width: w, display: "flex" }}
            >
              <Breadcrumb
                data-testid={`bar-${w}`}
                placement="bar"
                items={[
                  { label: "홈", href: "/parts/breadcrumb?at=home" },
                  { label: "주문", href: "/parts/breadcrumb?at=orders" },
                  { label: KO60 },
                ]}
              />
            </div>
          ))}
        </div>
      </Section>
      <Section id="set" title="SetCrumb — 화면이 정한 마지막 항목">
        <div className="demo-box" style={{ display: "flex" }}>
          <Breadcrumb
            data-testid="set"
            placement="bar"
            items={[
              { label: "홈", href: "/parts/breadcrumb?at=home" },
              { label: "거래처", href: "/parts/breadcrumb?at=list" },
              { label: "상세" },
            ]}
          />
        </div>
        {crumb && <SetCrumb label="A-012 한빛식품" />}
        {/* 둘째는 바로 위 항목 주소도 — 온 목록의 조건(페이지 · 거름)을 복원 */}
        {crumb2 && (
          <SetCrumb
            label="B-034 바른유통"
            parentHref="/parts/breadcrumb?at=list&page=3"
          />
        )}
        <div className="demo-row">
          <Button
            variant="outline"
            data-testid="toggle"
            onPress={() => setCrumb((v) => !v)}
          >
            {crumb ? "SetCrumb 떼기" : "SetCrumb 붙이기"}
          </Button>
          {/* 두 화면이 겹친 동안(옮겨 가는 중) — 나중에 붙은 것의 글, 하나를 떼면 남은 것의 글 */}
          <Button
            variant="outline"
            data-testid="toggle2"
            onPress={() => setCrumb2((v) => !v)}
          >
            {crumb2 ? "둘째 SetCrumb 떼기" : "둘째 SetCrumb 붙이기"}
          </Button>
        </div>
      </Section>
      <Section id="long" title="긴 이름이 여럿(page)">
        <Breadcrumb
          data-testid="long"
          items={[
            { label: "홈", href: "/parts/breadcrumb?at=home" },
            { label: KO60, href: "/parts/breadcrumb?at=a" },
            { label: KO60 },
          ]}
        />
      </Section>
    </>
  )
}
