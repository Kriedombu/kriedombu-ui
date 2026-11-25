import type { Metadata } from "next"
import Link from "next/link"
import { EmptyState, Spinner, buttonVariants } from "@heroui/react"

import { MeterBar } from "@/components/kit/meter-bar"
import { cn } from "@/lib/utils"

import { InPlacePagination, ToastDemo } from "../_parts/feedback-demos"
import { KitPage, KitSection } from "../_parts/kit-page"

export const metadata: Metadata = { title: "HeroUI 부품 먼저 — 부품 견본" }

// 견본 — HeroUI 부품을 먼저 쓴다(backlog 20 · B24): EmptyState · Toast · Breadcrumbs · Spinner · Meter · Pagination
// 규칙: 같은 일을 하는 HeroUI 부품이 있으면 그것을 쓰고, 직접 짤 때는 그 파일 머리에 이유를 적는다.
// 영어 기본 문구(Spinner 「Loading」 · EmptyState 「No results found」 · Pagination 「pagination」 · 닫기 「Close」 · Breadcrumbs)는 한국어로 덮는다(규칙 4)
// 아래 DIRECT는 components/kit에서 HeroUI 부품 대신(또는 감싸서) 직접 짠 것 — 새 부품이 생길 때 그 커밋에서 더한다
const DIRECT = [
  [
    "슬라이드(Rail)",
    "HeroUI v3에 캐러셀이 없다 — 스크롤 스냅 + 이전 · 다음 + 점(단추 모양만 HeroUI)",
  ],
  [
    "실행 취소 줄(UndoList)",
    "Toast는 몇 초 뒤 사라진다 — 되돌릴 시간을 사람이 정할 수 없어(WCAG 2.2.1) 목록 위 알림 줄로(다음 삭제까지 남는다)",
  ],
  [
    "파일 선택 칸(FileField)",
    "HeroUI에 없다. react-aria FileTrigger는 name을 받지 않고 누를 때마다 값을 비워 폼에 파일을 싣지 못한다 — 진짜 input을 칸에 감춘다",
  ],
  [
    "페이지 번호 링크(PageLinks)",
    "Pagination.Link는 단추라 주소가 없다 — 목록 페이지 번호는 링크여야 한다(자바스크립트 없이 · 새 탭 · 공유). 뼈대 · 모양은 Pagination 그대로",
  ],
  [
    "칩 · 적용된 필터(QueryChips · ActiveFilters)",
    "Chip은 누를 수 없는 표시, TagGroup은 선택 격자(링크 아님) — 주소를 바꾸는 것이라 링크로",
  ],
  [
    "자리표시 그림",
    "Skeleton은 「불러오는 중」 표시 — 그림이 들어갈 자리와 뜻이 다르다. 그림 자리표시 부품은 없다",
  ],
  [
    "알림(Toaster)",
    "Toast.Provider 그대로 — 기본 닫기 단추 이름이 영어라 같은 모양을 다시 짜 「알림 닫기」",
  ],
  [
    "현재 위치(PageCrumbs)",
    "Breadcrumbs를 nav로 감싸 한국어 이름 · 줄바꿈 — 항목이 줄지 않아(shrink-0) 긴 제목이 360에서 107px 넘쳤다",
  ],
  [
    "정도 막대(MeterBar)",
    "Meter 그대로 감싸 role만 meter 하나로 — react-aria의 역할 목록 「meter progressbar」를 axe 4.13이 역할 없음으로 센다",
  ],
] as const

export default function FeedbackSamplePage() {
  return (
    <KitPage
      title="HeroUI 부품 먼저"
      lead="같은 일을 하는 HeroUI 부품이 있으면 그것을 쓴다. 직접 짤 때는 그 파일 머리에 이유를 적는다. 맨 위 현재 위치가 Breadcrumbs다."
      source="backlog 20 · B24"
    >
      <KitSection
        title="빈 상태 — EmptyState"
        note="무엇이 없는지 · 다음에 할 일을 함께. 기본 글(영어)이 있어 늘 내용을 넣는다."
      >
        <EmptyState className="flex flex-col items-start gap-3 rounded-(--card-radius) border border-dashed border-border p-6">
          <p className="text-base font-semibold text-foreground">
            조건에 맞는 항목이 없어요
          </p>
          <p>검색어를 줄이거나 필터를 해제해 보세요.</p>
          <Link
            href="/kit"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            모든 견본 보기
          </Link>
        </EmptyState>
      </KitSection>

      <KitSection
        title="불러오는 중 — Spinner"
        note="role=status · 접근 이름은 한국어(aria-label)로 덮는다."
      >
        <div className="flex items-center gap-3 rounded-(--card-radius) bg-surface-secondary p-4">
          <Spinner aria-label="불러오는 중" />
          <span className="text-sm text-muted">목록을 불러오는 중이에요</span>
        </div>
      </KitSection>

      <KitSection
        title="정도 — Meter(MeterBar)"
        note="정원 · 남은 양처럼 범위가 정해진 값. 이름 · 값 글을 한국어로. HeroUI Meter의 역할 목록(meter progressbar)을 axe가 역할 없음으로 봐 MeterBar가 role=meter 하나로 고쳐 그린다."
      >
        <div className="grid max-w-xl gap-6">
          <MeterBar
            label="신청 현황"
            value={7}
            max={30}
            valueLabel="7 / 30명"
          />
          <MeterBar
            label="거의 찬 경우"
            value={27}
            max={30}
            valueLabel="27 / 30명"
            color="warning"
          />
        </div>
      </KitSection>

      <KitSection
        title="알림 — Toast"
        note="toast.success · danger · promise. 알림 자리는 레이아웃에 한 번(Toaster — 닫기 단추 「알림 닫기」)."
      >
        <ToastDemo />
      </KitSection>

      <KitSection
        title="페이지 이동 — Pagination"
        note="주소에 남기지 않아도 되는 짧은 목록(서랍 · 대화 상자 안)은 제자리 페이지 이동. 주소에 남길 목록은 링크 페이지 번호로 — Pagination.Link는 단추라 주소가 없다."
      >
        <InPlacePagination />
      </KitSection>

      <KitSection
        title="직접 짠 부품과 이유"
        note="components/kit에서 HeroUI 부품 대신(또는 감싸서) 직접 짠 것 — 파일 머리에 같은 이유가 있다."
      >
        <dl className="grid gap-3 text-sm md:grid-cols-[14rem_1fr]">
          {DIRECT.map(([name, why]) => (
            <div key={name} className="contents">
              <dt className="font-semibold">{name}</dt>
              <dd className="text-muted">{why}</dd>
            </div>
          ))}
        </dl>
      </KitSection>
    </KitPage>
  )
}
