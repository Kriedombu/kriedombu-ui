"use client"

// 89 사진(실패 대비) — 비율 템플릿(110) 안에 img. 없거나 받지 못하면 자리 표시자(깨진 그림을 보이지 않는다). 대런 웹 product-photo.tsx · product-card.tsx ProductThumb
// next/image를 쓰지 않는다 — 주소는 응답 그대로(명세 89)
// 사진이 없을 때의 자리 표시자는 셋(D9 결정 115 — 웹 보일러플레이트 placeholder.tsx를 패키지로): icon 상자 그림(기본) ·
//   tone 시드 색 영역(Radix Avatar soft variant — 바탕 3단 · 글 12단, 색 여섯 · 해시는 tone.ts) + 표지 글 · stripes 줄무늬 자리 표시자
// 바깥 배치 둘(D10 ① — 보고서 「닫힌 API는 바깥 배치만 열고 안쪽 모양은 닫습니다」 · Spectrum 2 styles가 배치 · 크기만 받는 선):
//   ratio="fill" 비율 대신 부모 영역을 채움(Next.js Image fill — 「부모 요소의 크기로 늘어남」 · 부모에 높이가 있어야 함) ·
//   radius="none" radius 없음(Radix Themes radius="none" · 영역 끝까지 닿는 그림 — Radix Inset). 색 · 안쪽 여백 · 자리 표시자 모양은 닫힌 채
/* eslint-disable @next/next/no-img-element */
import { Package } from "lucide-react"
import { useEffect, useRef, type ReactNode, type RefObject } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"
import { RatioFrame, type PhotoRatio } from "./AspectRatio.tsx"
import { photoTone } from "./tone.ts"
import { usePhotoLoad, type PhotoLoad, type PhotoState } from "./use-photo.ts"

export type PhotoFit = "contain" | "cover"
/** 사진이 없거나 받지 못했을 때의 자리 표시자 — icon 상자 그림(기본) · tone 시드 색 영역 · stripes 줄무늬 */
export type PhotoPlaceholder = "icon" | "tone" | "stripes"
/** tone 영역 위의 표지 글 — 제목(네 줄까지) · 보조 글(한 줄) */
export type PhotoCover = { title: string; sub?: string }
/** 사진 radius — photo(기본) · none(영역 끝까지 닿는 그림 · D10 ①) */
export type PhotoRadius = "photo" | "none"

export type PhotoProps = DomProps & {
  /** 없으면 자리 표시자 */
  src?: string | null
  /** ""면 장식 */
  alt: string
  /** 비율 여섯 가운데 하나, 또는 fill — 비율 없이 부모 영역(너비 · 높이)을 채움(부모에 높이가 있어야 함 · 영역 끝까지 닿는 첫 화면 그림 등) */
  ratio?: PhotoRatio | "fill"
  /** radius — photo(기본 · 카드 radius × 0.75) · none(영역 끝까지 닿는 그림) */
  radius?: PhotoRadius
  fit?: PhotoFit
  /** 사진이 없거나 받지 못했을 때의 자리 표시자 — icon(기본) · tone · stripes */
  placeholder?: PhotoPlaceholder
  /** tone의 색을 고르는 시드 — 같은 시드는 늘 같은 색. 없으면 표지 제목 → alt */
  seed?: string
  /** tone 영역 위 표지 글 */
  cover?: PhotoCover
  /** icon의 앱 분류 그림 — 기본은 상자 */
  fallbackIcon?: ReactNode
  /** 자리 표시자 글(「이미지 준비 중」) — icon은 그림 아래 · stripes는 가운데 */
  fallbackText?: string
  /** 첫 행만 eager */
  loading?: "lazy" | "eager"
  /** 가장 큰 첫 렌더만 — fetchPriority=high + eager */
  isPriority?: boolean
}

type FillProps = {
  src?: string | null
  alt: string
  fit?: PhotoFit
  placeholder?: PhotoPlaceholder
  seed?: string
  cover?: PhotoCover
  fallbackIcon?: ReactNode
  fallbackText?: string
  loading?: "lazy" | "eager"
  isPriority?: boolean
  load: PhotoLoad
  imgRef: RefObject<HTMLImageElement | null>
}

/** 템플릿 안을 채우는 것 — img 또는 자리 표시자(슬라이드 · 관리가 같이 쓴다) */
export function PhotoFill({
  alt,
  fit = "contain",
  placeholder = "icon",
  seed,
  cover,
  fallbackIcon,
  fallbackText,
  loading = "lazy",
  isPriority = false,
  load,
  imgRef,
}: FillProps) {
  if (load.state === "none" || load.state === "failed") {
    if (placeholder === "tone")
      return (
        <span
          className="kui-photo-fallback"
          data-slot="photo-fallback"
          data-placeholder="tone"
          data-tone={photoTone(seed ?? cover?.title ?? alt)}
        >
          {cover && (
            <span className="kui-cover">
              <span className="kui-cover-in">
                <span className="kui-cover-rule" />
                <span className="kui-cover-title">{cover.title}</span>
                <span className="kui-cover-sub">
                  {cover.sub && <SrGap />}
                  {cover.sub}
                </span>
              </span>
            </span>
          )}
        </span>
      )
    return (
      <span
        className="kui-photo-fallback"
        data-slot="photo-fallback"
        data-placeholder={placeholder}
      >
        {placeholder === "icon" && (
          <span className="kui-photo-icon" aria-hidden="true">
            {fallbackIcon ?? <Package strokeWidth={1.2} />}
          </span>
        )}
        {fallbackText && <span className="kui-photo-text">{fallbackText}</span>}
      </span>
    )
  }
  return (
    <img
      ref={imgRef}
      src={load.url ?? undefined}
      alt={alt}
      className="kui-photo-img"
      data-fit={fit}
      loading={isPriority ? "eager" : loading}
      fetchPriority={isPriority ? "high" : undefined}
      decoding="async"
      draggable={false}
      onLoad={load.onLoad}
      onError={load.onError}
    />
  )
}

/** 템플릿의 접근성 — 장식은 숨기고, 실패는 「{alt} — 불러오지 못했습니다」 그림 하나 */
export function photoA11y(
  state: PhotoState,
  alt: string,
  failed: (alt: string) => string
) {
  if (!alt) return { "aria-hidden": true as const }
  if (state === "failed")
    return { role: "img" as const, "aria-label": failed(alt) }
  if (state === "none") return { role: "img" as const, "aria-label": alt }
  return {}
}

export function Photo({
  src = null,
  alt,
  ratio = "1:1",
  radius = "photo",
  fit = "contain",
  placeholder = "icon",
  seed,
  cover,
  fallbackIcon,
  fallbackText,
  loading = "lazy",
  isPriority = false,
  ...rest
}: PhotoProps) {
  const copy = useCopy()
  const [load, imgRef] = usePhotoLoad(src)
  const misplaced =
    placeholder !== "tone" && (seed !== undefined || cover !== undefined)
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" && misplaced)
      console.warn(
        `kriedombu-ui Photo: seed · cover는 placeholder="tone"에서만 그립니다(지금 「${placeholder}」)`
      )
  }, [misplaced, placeholder])
  // fill은 부모 높이를 채운다 — 부모에 높이가 없으면 0으로 사라진다(개발 중 경고 · 운영에서는 조용히)
  const frame = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (process.env.NODE_ENV === "production" || ratio !== "fill") return
    const el = frame.current
    if (el && el.getBoundingClientRect().height === 0)
      console.warn(
        `kriedombu-ui Photo: ratio="fill"인데 부모 칸의 높이가 0입니다 — 부모에 높이(행 높이 · inset-block 등)를 주거나 비율(1:1 …)을 고릅니다`
      )
  }, [ratio])
  return (
    <RatioFrame
      {...domProps(rest, "photo")}
      frameRef={frame}
      data-photo={load.state}
      ratio={ratio}
      radius={radius}
      {...photoA11y(load.state, alt, copy.photo.failed)}
    >
      <PhotoFill
        alt={alt}
        fit={fit}
        placeholder={placeholder}
        seed={seed}
        cover={cover}
        fallbackIcon={fallbackIcon}
        fallbackText={fallbackText}
        loading={loading}
        isPriority={isPriority}
        load={load}
        imgRef={imgRef}
      />
    </RatioFrame>
  )
}
