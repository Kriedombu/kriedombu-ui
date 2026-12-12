"use client"

import { useState } from "react"
import {
  Box,
  Cable,
  Disc,
  Hand,
  Layers,
  Mail,
  Package,
  PackageOpen,
  Ribbon,
  Tag,
  Scroll,
} from "lucide-react"
import { CardGrid, LinkCard, LinkTiles, Photo } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { SHOTS } from "./_photos"

const TILES = [
  [Box, "골판지 박스", 128],
  [Mail, "봉투", 64],
  [Scroll, "테이프", 31],
  [Package, "완충재", 42],
  [Layers, "스트레치 필름과 랩", 12],
  [Tag, "라벨", 27],
  [Ribbon, "결속 밴드", 9],
  [Hand, KO60, 18],
] as const
/** 스크린샷 비교 짝(데모 49r)과 같은 아이콘 · 이름 · 개수 */
const SAMPLE_TILES = [
  [Box, "골판지 박스", 128],
  [Mail, "봉투", 64],
  [Disc, "테이프", 31],
  [PackageOpen, "완충재", 42],
  [Layers, "스트레치 필름과 랩", 12],
  [Tag, "라벨", 27],
  [Cable, "결속 밴드", 9],
  [Hand, "작업용 장갑과 안전 보호구", 18],
] as const

function Tiles({
  id,
  tiles = TILES,
  label = "분류",
}: {
  id: string
  tiles?: typeof TILES | typeof SAMPLE_TILES
  label?: string
}) {
  return (
    <LinkTiles aria-label={label} data-testid={id}>
      {tiles.map(([I, name, n], i) => (
        <LinkCard
          key={i}
          layout="tile"
          href={`#cat-${i}`}
          title={name}
          // 데모 짝은 데모처럼 수와 「개」가 다른 글 마디(마디 사이에는 글자 짝 간격이 없어 너비가 0.02px 다름)
          description={tiles === SAMPLE_TILES ? <>{n}개</> : `${n}개`}
          icon={<I />}
          data-testid={`${id}-${i}`}
        />
      ))}
    </LinkTiles>
  )
}

export default function LinkCardDemo() {
  const [pending, setPending] = useState(false)
  return (
    <>
      <Section id="cards" title="누르는 카드 — 전체가 링크 하나">
        <CardGrid size="lg">
          <LinkCard
            data-testid="orders"
            href="#to-orders"
            title="주문 내역 보기"
            description="최근 주문 12건"
          />
          <LinkCard
            data-testid="tax"
            href="#to-tax"
            title="세금계산서"
            description="최근 3건"
          />
          <LinkCard
            data-testid="long"
            href="#to-long"
            title={KO60}
            description={EN60}
          />
        </CardGrid>
      </Section>
      <Section id="status" title="할 일 · 완료(05 여쭘-5)">
        <CardGrid size="lg">
          <LinkCard
            data-testid="plain"
            href="#to-plain"
            title="사업자 정보"
            description="등록한 정보를 확인합니다"
          />
          <LinkCard
            data-testid="todo"
            href="#to-todo"
            title="배송지 등록"
            description="첫 주문 전에 등록합니다"
            status="todo"
            statusText="할 일"
          />
          <LinkCard
            data-testid="done"
            href="#to-done"
            title="사업자등록증 제출"
            description="승인을 기다립니다"
            status="done"
            statusText="완료"
          />
        </CardGrid>
      </Section>
      <Section id="pending" title="이동 중 — 흐리지 않고 다시 눌러도 한 번">
        <div onClick={() => setPending(true)} style={{ maxWidth: 360 }}>
          <LinkCard
            data-testid="pend"
            href="#to-pending"
            title="견적 요청"
            description="새 견적을 요청합니다"
            isPending={pending}
          />
        </div>
      </Section>
      <Section id="tiles" title="분류 타일 — 4열 · 부모 760 이상 8열">
        <Tiles id="tiles" />
        {[759, 760].map((w) => (
          <div key={w} style={{ width: `min(${w}px, 100%)` }}>
            <Tiles id={`tiles-${w}`} />
          </div>
        ))}
      </Section>
      <Section id="tiles-sample" title="시안 49r과 같은 여덟 칸">
        <Tiles id="tiles-s" tiles={SAMPLE_TILES} label="분류(데모와 같은 칸)" />
      </Section>
      <Section
        id="media"
        title="이미지 영역 · 위 글(D9) — 세로: 그림이 위 · 양옆 끝까지"
        note="media에 89 Photo(장식 — alt 빈 글) · 위 글은 제목 위. 링크 이름은 카드 안 글 전체(위 글 · 제목 · 보조 글)"
      >
        <CardGrid size="md">
          <LinkCard
            data-testid="m-notice"
            href="#to-m-notice"
            eyebrow="공지"
            title="12월 배송 일정 안내"
            description="연말에는 택배 물량이 늘어 하루 늦게 도착할 수 있습니다"
            media={
              <Photo src={null} alt="" ratio="16:9" placeholder="stripes" />
            }
          />
          <LinkCard
            data-testid="m-book"
            href="#to-m-book"
            eyebrow="자료실 · 새로 들어옴"
            title="달빛 아래 도서관"
            description="한서윤 지음"
            media={
              <Photo
                src={null}
                alt=""
                ratio="4:3"
                placeholder="tone"
                seed="item-05"
                cover={{ title: "달빛 아래 도서관", sub: "한서윤 지음" }}
              />
            }
          />
          <LinkCard
            data-testid="m-shot"
            href="#to-m-shot"
            eyebrow="사용 후기"
            title="이중골 박스로 바꾼 뒤"
            description="파손 문의가 절반으로 줄었습니다"
            media={<Photo src={SHOTS[0]} alt="" ratio="16:9" fit="cover" />}
          />
          <LinkCard
            data-testid="m-todo"
            href="#to-m-todo"
            eyebrow="가입 절차"
            title="배송지 등록"
            description="첫 주문 전에 등록합니다"
            status="todo"
            statusText="할 일"
            media={
              <Photo src={null} alt="" ratio="16:9" placeholder="stripes" />
            }
          />
        </CardGrid>
      </Section>
      <Section
        id="horizontal"
        title="가로(D9) — 그림 왼쪽 96 · 글 오른쪽 · 위 맞춤"
      >
        <div
          style={{ display: "grid", gap: 12, maxWidth: 560 }}
          data-testid="h-list"
        >
          <LinkCard
            data-testid="h-book"
            orientation="horizontal"
            href="#to-h-book"
            eyebrow="소설 · 대출 가능"
            title="달빛 아래 도서관"
            description="한서윤 지음 · 2026"
            media={
              <Photo
                src={null}
                alt=""
                ratio="2:3"
                placeholder="tone"
                seed="item-05"
                cover={{ title: "달빛 아래 도서관", sub: "한서윤 지음" }}
              />
            }
          />
          <LinkCard
            data-testid="h-shot"
            orientation="horizontal"
            href="#to-h-shot"
            eyebrow="사용 후기"
            title="이중골 박스로 바꾼 뒤"
            description="파손 문의가 절반으로 줄었습니다"
            media={<Photo src={SHOTS[1]} alt="" fit="cover" />}
          />
          <LinkCard
            data-testid="h-long"
            orientation="horizontal"
            href="#to-h-long"
            eyebrow={EN60}
            title={KO60}
            description={EN60}
            media={
              <Photo
                src={null}
                alt=""
                ratio="2:3"
                placeholder="tone"
                seed="item-02"
              />
            }
          />
        </div>
      </Section>
    </>
  )
}
