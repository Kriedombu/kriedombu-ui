"use client"

import { useEffect, useState } from "react"
import { Banner } from "kriedombu-ui"

import { COLS } from "./_cols"
import { KO60, Section } from "./_section"

/** 남은 분 — 붙기 전에는 같은 글자 수의 「--」 */
function useLeft(start: boolean) {
  const [left, setLeft] = useState<number | null>(null)
  useEffect(() => {
    if (!start) return
    const t = setTimeout(() => setLeft(4), 400)
    return () => clearTimeout(t)
  }, [start])
  return left === null ? "--" : String(left).padStart(2, "0")
}

export default function BannerDemo() {
  const mm = useLeft(true)
  return (
    <>
      <Section id="strip" title="얇은 안내 띠 — 한 줄 · 좁으면 줄인 글">
        <Banner
          variant="strip"
          data-testid="strip"
          aria-label="데모 사이트"
          text={`데모 사이트입니다 · 매시 정각에 처음 모습으로 돌아갑니다 · ${mm}분 남음 · 메일은 보내지 않습니다`}
          shortText={`데모 · ${mm}분 남음`}
          action={{
            label: "관리자 화면 보기",
            href: "https://example.com/admin",
            hint: "새 탭에서 열립니다 · 체험 계정으로 로그인됩니다",
            isNewTab: true,
          }}
        />
        <p data-testid="below" style={{ margin: 0 }}>
          띠 아래 글
        </p>
      </Section>
      <Section id="widths" title="부모 641 · 640 · 320">
        {[641, 640, 320].map((w) => (
          <div key={w} style={{ width: `min(${w}px, 100%)` }}>
            <Banner
              variant="strip"
              data-testid={`strip-${w}`}
              aria-label={`안내 ${w}`}
              text="데모 사이트입니다 · 매시 정각에 처음 모습으로 돌아갑니다 · 04분 남음"
              shortText="데모 · 04분 남음"
              action={{ label: "관리자 화면 보기", href: "/parts/banner" }}
            />
          </div>
        ))}
      </Section>
      <Section id="long" title="긴 글(한글 60자) · 줄인 글 없음">
        <div style={{ width: "min(360px, 100%)" }}>
          <Banner
            variant="strip"
            data-testid="strip-long"
            aria-label="긴 안내"
            text={KO60}
            action={{ label: "보기", href: "/parts/banner" }}
          />
        </div>
      </Section>
      <Section id="block" title="배너 — 링크 · 링크 아님">
        <div style={COLS}>
          <Banner
            data-testid="block-link"
            title="연말 단가표가 나왔습니다"
            description="12월 1일부터 적용됩니다."
            href="/parts/banner?from=block"
          />
          <Banner
            data-testid="block"
            title="점검 안내"
            description="11월 30일 02:00-04:00에 점검합니다."
            headingLevel={3}
          />
          <Banner data-testid="block-long" title={KO60} description={KO60} />
        </div>
      </Section>
    </>
  )
}
