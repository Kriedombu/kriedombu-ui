"use client"

import { useEffect, useState } from "react"
import {
  AsidePanel,
  Banner,
  ButtonLink,
  DetailList,
  LinkCard,
  Panel,
  Person,
  Photo,
  Rail,
  Stack,
  type BannerAction,
} from "kriedombu-ui"

import { COLS } from "./_cols"
import { KO60, Section } from "./_section"

/** 남은 분 — 하이드레이션 전에는 같은 글자 수의 「--」 */
function useLeft(start: boolean) {
  const [left, setLeft] = useState<number | null>(null)
  useEffect(() => {
    if (!start) return
    const t = setTimeout(() => setLeft(4), 400)
    return () => clearTimeout(t)
  }, [start])
  return left === null ? "--" : String(left).padStart(2, "0")
}

/** 홍보 패널 데모 데이터 — eyebrow · 액션 둘 · 그림 */
const SLIDES: {
  eyebrow: string
  title: string
  text: string
  cover: { title: string; sub?: string }
  actions: [BannerAction, BannerAction]
}[] = [
  {
    eyebrow: "겨울 기획전",
    title: "겨울 신상품 최대 30% 할인",
    text: "12월 31일까지 기획전 상품을 할인된 가격에 주문할 수 있습니다.",
    cover: { title: "겨울 기획", sub: "12월" },
    actions: [
      { label: "기획전 보기", href: "/parts/banner?at=main-1" },
      { label: "쿠폰 받기", href: "/parts/banner?at=sub-1" },
    ],
  },
  {
    eyebrow: "단가표",
    title: "2027년 단가표가 나왔습니다",
    text: "새 단가는 1월 1일 주문부터 적용합니다.",
    cover: { title: "단가표", sub: "2027" },
    actions: [
      { label: "단가표 보기", href: "/parts/banner?at=main-2" },
      { label: "내려받기", href: "/parts/banner?at=sub-2" },
    ],
  },
  {
    eyebrow: "신규 회원",
    title: "첫 주문 배송비 무료",
    text: "가입 후 30일 안의 첫 주문에 적용합니다.",
    cover: { title: "첫 주문", sub: "무료 배송" },
    actions: [
      { label: "회원 가입", href: "/parts/banner?at=main-3" },
      { label: "혜택 안내", href: "/parts/banner?at=sub-3" },
    ],
  },
]
const [S1] = SLIDES

export default function BannerDemo() {
  const mm = useLeft(true)
  return (
    <>
      <Section id="strip" title="얇은 안내 밴드 — 한 줄 · 좁으면 줄인 글">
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
          밴드 아래 글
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
              action={{
                label: "관리자 화면 보기",
                href: `/parts/banner?from=strip-${w}`,
              }}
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
      <Section
        id="actions"
        title="홍보 패널 — eyebrow · 액션 둘 · 하나(바탕 옅은 패널)"
        note="액션이 있으면 바탕은 옅은 패널입니다 — 주 버튼이 강조색이라 강조색 바탕에 묻히기 때문입니다"
      >
        <Stack gap="section">
          <Banner
            data-testid="act2"
            eyebrow={S1.eyebrow}
            title={S1.title}
            description={S1.text}
            actions={S1.actions}
          />
          <Banner
            data-testid="act1"
            eyebrow="안내"
            title="새 배송 정책을 확인하십시오"
            description="1월부터 묶음 배송 기준이 바뀝니다."
            actions={[
              {
                label: "자세히",
                href: "https://example.com/policy",
                hint: "새 탭에서 열립니다",
                isNewTab: true,
              },
            ]}
            headingLevel={3}
          />
        </Stack>
      </Section>
      <Section
        id="media"
        title="그림 끝 영역 — 넓으면 글 3 : 그림 2 · 패널 640 아래 장식은 숨김 · 뜻 있으면 위로"
      >
        <Stack gap="section">
          <Banner
            data-testid="media-wide"
            eyebrow={S1.eyebrow}
            title={S1.title}
            description={S1.text}
            actions={S1.actions}
            media={{ alt: "", seed: "banner-1", cover: S1.cover }}
          />
          <div style={{ width: "min(641px, 100%)" }}>
            <Banner
              data-testid="media-641"
              eyebrow="단가표"
              title="연말 단가표가 나왔습니다"
              description="12월 1일부터 적용됩니다."
              media={{ alt: "", seed: "banner-2", cover: SLIDES[1].cover }}
            />
          </div>
          <div style={{ width: "min(640px, 100%)" }}>
            <Banner
              data-testid="media-deco"
              title="연말 단가표가 나왔습니다"
              description="장식 그림 — 패널 640에서 숨습니다."
              media={{ alt: "", seed: "banner-2", cover: SLIDES[1].cover }}
            />
          </div>
          <div style={{ width: "min(640px, 100%)" }}>
            <Banner
              data-testid="media-meant"
              title="첫 주문 배송비 무료"
              description="뜻 있는 그림 — 패널 640에서 글 위로 쌓입니다."
              actions={[SLIDES[2].actions[0]]}
              media={{
                alt: "첫 주문 무료 배송 안내 그림",
                seed: "banner-3",
                cover: SLIDES[2].cover,
              }}
            />
          </div>
        </Stack>
      </Section>
      <Section id="rail" title="슬라이드 안 — 장마다 그림 · 액션(Rail full)">
        <Rail data-testid="rail" title="안내" itemSize="full" controls="footer">
          {SLIDES.map((s, i) => (
            <Banner
              key={s.title}
              eyebrow={s.eyebrow}
              title={s.title}
              description={s.text}
              actions={s.actions}
              media={{ alt: "", seed: `banner-${i + 1}`, cover: s.cover }}
              headingLevel={3}
            />
          ))}
        </Rail>
      </Section>
      <Section
        id="narrow"
        title="좁은 너비 320 — 한글 60자 · 액션 둘 · 뜻 있는 그림"
      >
        <div style={{ width: "min(320px, 100%)" }}>
          <Banner
            data-testid="narrow"
            eyebrow="표지 글"
            title={KO60}
            description={KO60}
            actions={[
              { label: KO60.slice(0, 20), href: "/parts/banner?at=long-1" },
              { label: "보조", href: "/parts/banner?at=long-2" },
            ]}
            media={{ alt: "긴 글 그림", seed: "banner-long" }}
          />
        </div>
      </Section>
      <Section
        id="profile"
        title="사이드 영역 회원 패널(D-L3) — 새 컴포넌트가 아니라 지금 컴포넌트 컴포지션"
        note="AsidePanel 안 패널 셋 — 헤더(Person + 보조 버튼) · 내 현황(DetailList) · 종료 임박(LinkCard 가로 variant · 그림 96 안쪽). 패널 안에 카드를 넣지 않습니다(렌더 검사 「서피스 안 서피스」)"
      >
        <div style={{ width: "min(320px, 100%)" }}>
          <AsidePanel data-testid="profile" aria-label="회원 현황">
            <Panel aria-label="회원 정보">
              <Stack gap="tight">
                <Person name="김담당" description="우수 회원 · 적립 3%" />
                <ButtonLink
                  href="/parts/banner?at=me"
                  variant="secondary"
                  fullWidth
                >
                  내 정보
                </ButtonLink>
              </Stack>
            </Panel>
            <Panel title="내 현황" headingLevel={3}>
              <DetailList
                variant="bare"
                items={[
                  { label: "진행 중 주문", value: "3건" },
                  { label: "적립금", value: "1,200원" },
                ]}
              />
            </Panel>
            <LinkCard
              href="/parts/banner?at=due"
              orientation="horizontal"
              eyebrow="종료 임박"
              title="겨울 기획 세트"
              description="12월 12일까지"
              media={
                <Photo
                  src={null}
                  alt=""
                  placeholder="tone"
                  seed="banner-due"
                  cover={{ title: "겨울 기획" }}
                  ratio="2:3"
                />
              }
            />
          </AsidePanel>
        </div>
      </Section>
    </>
  )
}
