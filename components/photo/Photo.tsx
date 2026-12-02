"use client"

// 89 사진(실패 대비) — 비율 틀(110) 안에 img. 없거나 받지 못하면 자리표시(깨진 그림을 보이지 않는다). 대런 웹 product-photo.tsx · product-card.tsx ProductThumb
// next/image를 쓰지 않는다 — 주소는 응답 그대로(명세 89)
// 사진이 없을 때의 자리는 셋(D9 결정 115 — 웹 보일러플레이트 placeholder.tsx를 패키지로): icon 상자 그림(기본) ·
//   tone 시드 색 칸(Radix Avatar soft 꼴 — 바탕 3단 · 글 12단, 색 여섯 · 해시는 tone.ts) + 표지 글 · stripes 줄무늬 사진 자리
/* eslint-disable @next/next/no-img-element */
import { Package } from "lucide-react"
import { useEffect, type ReactNode, type RefObject } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { AspectRatio, type PhotoRatio } from "./AspectRatio.tsx"
import { photoTone } from "./tone.ts"
import { usePhotoLoad, type PhotoLoad, type PhotoState } from "./use-photo.ts"

export type PhotoFit = "contain" | "cover"
/** 사진이 없거나 받지 못했을 때의 자리 — icon 상자 그림(기본) · tone 시드 색 칸 · stripes 줄무늬 */
export type PhotoPlaceholder = "icon" | "tone" | "stripes"
/** tone 칸 위의 표지 글 — 제목(네 줄까지) · 보조 글(한 줄) */
export type PhotoCover = { title: string; sub?: string }

export type PhotoProps = DomProps & {
  /** 없으면 자리표시 */
  src?: string | null
  /** ""면 장식 */
  alt: string
  ratio?: PhotoRatio
  fit?: PhotoFit
  /** 사진이 없거나 받지 못했을 때의 자리 — icon(기본) · tone · stripes */
  placeholder?: PhotoPlaceholder
  /** tone의 색을 고르는 시드 — 같은 시드는 늘 같은 색. 없으면 표지 제목 → alt */
  seed?: string
  /** tone 칸 위 표지 글 */
  cover?: PhotoCover
  /** icon의 앱 분류 그림 — 기본은 상자 */
  fallbackIcon?: ReactNode
  /** 자리표시 글(「이미지 준비 중」) — icon은 그림 아래 · stripes는 가운데 */
  fallbackText?: string
  /** 첫 줄만 eager */
  loading?: "lazy" | "eager"
  /** 가장 큰 첫 그림만 — fetchPriority=high + eager */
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

/** 틀 안을 채우는 것 — img 또는 자리표시(넘김 · 관리가 같이 쓴다) */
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
              <span className="kui-cover-rule" />
              <span className="kui-cover-title">{cover.title}</span>
              <span className="kui-cover-sub">{cover.sub}</span>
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

/** 틀의 접근성 — 장식은 숨기고, 실패는 「{alt} — 불러오지 못했습니다」 그림 하나 */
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
  return (
    <AspectRatio
      {...domProps(rest, "photo")}
      data-photo={load.state}
      ratio={ratio}
      radius="photo"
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
    </AspectRatio>
  )
}
