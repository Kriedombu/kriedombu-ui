"use client"

import { Plus } from "lucide-react"
import {
  Button,
  Container,
  PageHead,
  SectionHead,
  StatusBadge,
  TextLink,
} from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { Spaced } from "./_sr-gap"

const three = (
  <>
    <Button variant="outline">취소</Button>
    <Button variant="outline">임시 저장</Button>
    <Button>저장</Button>
  </>
)

export default function PageHeadDemo() {
  return (
    <>
      <Section id="full" title="다 있는 머리(h1)">
        <PageHead
          data-testid="full"
          title="OR-1124-03 주문"
          parentLink={{
            href: "/parts/page-head?from=list",
            label: "주문 목록",
          }}
          overline="주문 관리"
          badge={
            <Spaced>
              <StatusBadge tone="info" data-testid="badge">
                출고 준비
              </StatusBadge>
              <StatusBadge tone="success">결제 완료</StatusBadge>
            </Spaced>
          }
          originalName={{ text: "Order OR-1124-03", lang: "en" }}
          description="한빛식품 · 담당 김민지"
          meta="2026.11.24 07:30 · 312건 가운데 3번째"
          actions={three}
        />
      </Section>
      <Section id="level" title="제목 단계만 바꿈(크기 그대로)">
        <PageHead data-testid="lvl2" level={2} title="거래처 관리" />
        <PageHead data-testid="min" level={2} title="빈 칸 없는 머리" />
        {/* 옛 이름 back(v0.5에서 제거)도 같은 자리 — 상위 링크 줄 */}
        <PageHead
          data-testid="old-back"
          level={2}
          title="옛 back 이름"
          back={{ href: "/parts/page-head?from=old", label: "목록" }}
        />
      </Section>
      <Section
        id="display"
        title="큰 제목(size display) — 디스플레이 스케일 · kui 칸 1024 위 35/40 · 아래 28/36"
        note="밀도와 상관없이 같은 크기 · 굵기 700 · Radix 자간(결정 161 G5). 이 페이지 본문이 kui 컨테이너라 넓은 화면은 35, 아래 상자(칸 600)는 한 단계 내린 28"
      >
        <PageHead
          data-testid="display"
          size="display"
          title="카테고리별로 찾아보세요"
          parentLink={{ href: "/parts/page-head?from=home", label: "홈" }}
          description="필요한 항목을 고르면 바로 신청할 수 있습니다"
        />
        <div className="demo-box" style={{ width: "100%", maxWidth: 600 }}>
          <Container data-testid="display-box">
            <PageHead
              data-testid="display-narrow"
              level={2}
              size="display"
              title="항목 목록"
            />
          </Container>
        </div>
      </Section>
      <Section id="narrow" title="부모 479 · 480 · 481">
        <div className="demo-scroll" data-scroll-x="">
          {[479, 480, 481].map((w) => (
            <div key={w} className="demo-box" style={{ width: w }}>
              <PageHead
                data-testid={`w-${w}`}
                level={2}
                title="상품 등록"
                actions={three}
              />
            </div>
          ))}
        </div>
      </Section>
      <Section id="long" title="긴 제목">
        <PageHead
          data-testid="long-ko"
          level={2}
          title={KO60}
          badge={<StatusBadge tone="neutral">임시</StatusBadge>}
          actions={<Button startIcon={<Plus />}>등록</Button>}
        />
        <PageHead data-testid="long-en" level={2} title={EN60} />
      </Section>
      <Section id="section" title="섹션 헤더">
        <SectionHead
          data-testid="sec"
          title="최근 주문"
          description="지난 7일"
          action={
            <TextLink href="/parts/page-head?more=1" isStandalone>
              더 보기
            </TextLink>
          }
        />
        <SectionHead
          data-testid="sec3"
          level={3}
          title="배송지"
          action={
            <Button size="sm" variant="outline">
              수정
            </Button>
          }
        />
        <SectionHead data-testid="sec-long" title={KO60} />
      </Section>
    </>
  )
}
