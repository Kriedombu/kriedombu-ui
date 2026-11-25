import type { Metadata } from "next"

import {
  CoverPlaceholder,
  PhotoPlaceholder,
} from "@/components/kit/placeholder"
import { formatSampleDate, placeName, sampleItems } from "@/lib/sample/kit"

import { KitPage, KitSection } from "../_parts/kit-page"

export const metadata: Metadata = { title: "자리표시 그림 — 부품 견본" }

// 견본 — 자리표시 그림(backlog 15 · B9). 표지형 여섯 색 · 폭을 따라 커지는 글자 · 사진형
const TONES = [1, 2, 3, 4, 5, 6] as const

export default function PlaceholderSamplePage() {
  const first = sampleItems[2]
  return (
    <KitPage
      title="자리표시 그림"
      lead="진짜 그림이 오기 전의 자리. 표지형은 이름 글자를 얹은 색 칸(장식 — aria-hidden), 사진형은 줄무늬. 색은 토큰(--placeholder-1…6 · --photo-a/b)이라 프리셋이 덮는다."
      source="backlog 15 · B9"
    >
      <KitSection
        title="표지형 — 여섯 색"
        note="색은 seed(없으면 제목)로 정해진다 — 같은 항목은 목록 · 상세에서 늘 같은 색. tone으로 직접 정할 수도 있다."
      >
        <ul className="grid grid-cols-3 gap-4 sm:grid-cols-6">
          {TONES.map((tone, i) => {
            const item = sampleItems[i]
            return (
              <li key={tone} className="flex flex-col gap-2">
                <CoverPlaceholder
                  tone={tone}
                  title={item.title}
                  sub={placeName(item.place)}
                />
                <span className="text-xs text-muted">--placeholder-{tone}</span>
              </li>
            )
          })}
        </ul>
      </KitSection>

      <KitSection
        title="폭을 따라 커지는 글자"
        note="글자 크기 · 여백이 표지 폭의 비율(컨테이너 쿼리 단위 cqw) — 좁은 줄 · 넓은 상세에서 같은 모양."
      >
        <div className="flex flex-wrap items-end gap-6">
          {["w-20", "w-36", "w-56"].map((w) => (
            <div key={w} className={w}>
              <CoverPlaceholder
                seed={first.id}
                title={first.title}
                sub={formatSampleDate(first.date)}
              />
            </div>
          ))}
        </div>
      </KitSection>

      <KitSection
        title="사진형"
        note="비스듬한 줄무늬 + 두 색 그러데이션. 오른쪽 아래 꼬리표는 장식(aria-hidden). children을 얹을 수 있다."
      >
        <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
          <PhotoPlaceholder ratio="16/9" className="flex items-end">
            <div className="flex flex-col gap-1 p-5 text-white md:p-8">
              <p className="text-sm">그림 위에 얹은 글</p>
              <p className="font-heading text-2xl font-bold md:text-3xl">
                첫 화면 큰 그림 자리
              </p>
            </div>
          </PhotoPlaceholder>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-1">
            <PhotoPlaceholder ratio="4/3" />
            <PhotoPlaceholder ratio="4/3" label="" />
          </div>
        </div>
      </KitSection>
    </KitPage>
  )
}
