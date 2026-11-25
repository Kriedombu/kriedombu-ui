import type { Metadata } from "next"

import { ItemCard } from "@/components/kit/item-card"
import { PhotoPlaceholder } from "@/components/kit/placeholder"
import {
  GuestNotice,
  SaveToggle,
  ShareButton,
} from "@/components/kit/save-share"
import { sampleItems } from "@/lib/sample/kit"

import { KitPage, KitSection } from "../_parts/kit-page"
import { Eyebrow, Meta } from "../_parts/sample-bits"

export const metadata: Metadata = { title: "저장 · 공유 — 부품 견본" }

// 견본 — 저장 토글 · 주소 복사 공유 · 손님 로그인 안내(backlog 25 · B12). 저장은 화면 상태만, 공유는 주소 복사 + 알림
export default function SaveShareSamplePage() {
  return (
    <KitPage
      title="저장 · 공유 · 로그인 안내"
      lead="저장은 토글(aria-pressed — 글은 그대로, 아이콘 · 칸 색이 바뀐다). 공유는 주소 복사 + 알림. 손님이 저장을 누르면 바로 아래 로그인 안내."
      source="backlog 25 · B12"
    >
      <KitSection
        title="회원"
        note="저장을 누르면 채운 아이콘 · 강조색 칸. 공유를 누르면 주소를 복사하고 알림이 뜬다."
      >
        <div className="flex flex-wrap items-start gap-2">
          <SaveToggle />
          <ShareButton />
        </div>
      </KitSection>

      <KitSection
        title="손님"
        note="눌러도 저장 상태가 바뀌지 않고 로그인 안내가 나온다(로그인 뒤 이 경로로 돌아오게 next를 붙인다)."
      >
        <SaveToggle isGuest className="max-w-md" />
      </KitSection>

      <KitSection
        title="로그인 안내만"
        note="GuestNotice — 회원 기능 앞에 따로 둘 때."
      >
        <GuestNotice
          title="로그인하면 저장할 수 있어요"
          text="저장한 것은 내 저장함에 모여요."
          className="max-w-md"
        />
      </KitSection>

      <KitSection
        title="카드 안에서"
        note="행동 칸(z-10)에 둔다 — 카드를 눌러도 상세로 가고, 단추는 따로 눌린다. 접근 이름은 「<항목> 저장 · 공유」."
      >
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sampleItems.slice(0, 3).map((item, i) => (
            <li key={item.id}>
              <ItemCard
                href={`/kit/card/${item.id}`}
                title={item.title}
                media={<PhotoPlaceholder ratio="16/9" label="" />}
                eyebrow={<Eyebrow item={item} />}
                meta={<Meta item={item} />}
                actions={
                  <>
                    <SaveToggle
                      size="sm"
                      itemLabel={item.title}
                      defaultSelected={i === 0}
                    />
                    <ShareButton
                      size="sm"
                      itemLabel={item.title}
                      url={`/kit/card/${item.id}`}
                    />
                  </>
                }
                className="h-full"
              />
            </li>
          ))}
        </ul>
      </KitSection>
    </KitPage>
  )
}
