"use client"

// 89 사진(실패 대비) — 비율 틀(110) 안에 img. 없거나 받지 못하면 자리표시(깨진 그림을 보이지 않는다). 대런 웹 product-photo.tsx · product-card.tsx ProductThumb
// next/image를 쓰지 않는다 — 주소는 응답 그대로(명세 89)
/* eslint-disable @next/next/no-img-element */
import { Package } from "lucide-react"
import type { ReactNode, RefObject } from "react"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { AspectRatio, type PhotoRatio } from "./AspectRatio.tsx"
import { usePhotoLoad, type PhotoLoad, type PhotoState } from "./use-photo.ts"

export type PhotoFit = "contain" | "cover"

export type PhotoProps = DomProps & {
  /** 없으면 자리표시 */
  src?: string | null
  /** ""면 장식 */
  alt: string
  ratio?: PhotoRatio
  fit?: PhotoFit
  /** 앱의 분류 그림 — 기본은 상자 */
  fallbackIcon?: ReactNode
  /** 자리표시 아래 글(「이미지 준비 중」) */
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
  fallbackIcon,
  fallbackText,
  loading = "lazy",
  isPriority = false,
  load,
  imgRef,
}: FillProps) {
  if (load.state === "none" || load.state === "failed")
    return (
      <span className="kui-photo-fallback" data-slot="photo-fallback">
        <span className="kui-photo-icon" aria-hidden="true">
          {fallbackIcon ?? <Package strokeWidth={1.2} />}
        </span>
        {fallbackText && <span className="kui-photo-text">{fallbackText}</span>}
      </span>
    )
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
  fallbackIcon,
  fallbackText,
  loading = "lazy",
  isPriority = false,
  ...rest
}: PhotoProps) {
  const copy = useCopy()
  const [load, imgRef] = usePhotoLoad(src)
  return (
    <AspectRatio
      {...domProps(rest)}
      data-slot="photo"
      data-photo={load.state}
      ratio={ratio}
      radius="photo"
      {...photoA11y(load.state, alt, copy.photo.failed)}
    >
      <PhotoFill
        alt={alt}
        fit={fit}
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
