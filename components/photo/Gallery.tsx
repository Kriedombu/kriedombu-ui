"use client"

// 90 사진 슬라이드 — 큰 사진 한 장 + 좌우 버튼 + 위치 + 작은 사진 행. 대런 웹 product-gallery.tsx:33-243 · 복원-A 90r
// 슬라이드는 늘 한 칸(지금 장이 나가고 고른 장이 들어옴) · 끝 ↔ 처음 순환 · 자동으로 슬라이드하지 않음 · 동작 줄이기면 바로
// 역할: APG Carousel(Grouped) — 루트 roledescription(문구 gallery.carousel) · 장마다 group + roledescription(gallery.slide) ·
//   작은 사진 버튼은 이름 붙은 group(gallery.picker) 안, 지금 장의 버튼은 aria-current(Tab에 남는다 — APG · aria-disabled는 NVDA가 「사용불가」로 읽어 결정 174 B4에서 바꿈)
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react"

import { buttonAttrs } from "../button/attrs.ts"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { motion } from "../core/motion.ts"
import type { PhotoRatio } from "./AspectRatio.tsx"
import { Photo, PhotoFill, photoA11y } from "./Photo.tsx"
import { usePhotoLoad } from "./use-photo.ts"

/** 손가락 가로 거리(px) — 세로보다 커야 슬라이드한다 */
const SWIPE = 40

export type GalleryImage = {
  id: string
  /** 큰 그림 주소 */
  large: string | null
  /** 작은 사진 주소 */
  small: string | null
}

export type GalleryProps = DomProps & {
  /** 상품 이름 */
  label: string
  /** 정한 순서 */
  images: readonly GalleryImage[]
  index?: number
  defaultIndex?: number
  onChange?: (index: number) => void
  ratio?: PhotoRatio
  fallbackIcon?: ReactNode
}

function Slide({
  image,
  i,
  n,
  at,
  label,
  fallbackIcon,
  slideRef,
}: {
  image: GalleryImage
  i: number
  n: number
  at: number
  label: string
  fallbackIcon?: ReactNode
  slideRef: (el: HTMLDivElement | null) => void
}) {
  const copy = useCopy()
  const [load, imgRef] = usePhotoLoad(image.large)
  // 대체 글은 이름만 — 위치는 장의 이름(「1 / 5」)이 한 번 말한다(결정 174 C11 · 셋이던 위치 말을 하나로)
  const alt = label
  const on = i === at
  return (
    <div
      ref={slideRef}
      role="group"
      aria-roledescription={copy.gallery.slide}
      aria-label={`${i + 1} / ${n}`}
      aria-hidden={on ? undefined : true}
      inert={!on}
      data-slot="gallery-slide"
      data-current={on || undefined}
      data-photo={load.state}
      className="kui-gallery-slide"
    >
      <span
        className="kui-gallery-photo"
        {...photoA11y(load.state, alt, copy.photo.failed)}
      >
        <PhotoFill
          alt={alt}
          fallbackIcon={fallbackIcon}
          loading={on ? "eager" : "lazy"}
          isPriority={i === 0}
          load={load}
          imgRef={imgRef}
        />
      </span>
    </div>
  )
}

function Thumb({
  image,
  i,
  selected,
  fallbackIcon,
  onSelect,
}: {
  image: GalleryImage
  i: number
  selected: boolean
  fallbackIcon?: ReactNode
  onSelect: () => void
}) {
  const copy = useCopy()
  const [load, imgRef] = usePhotoLoad(image.small)
  return (
    <button
      type="button"
      aria-label={copy.gallery.show(i + 1)}
      // 지금 장은 aria-current — aria-disabled는 NVDA가 「사용불가」로 읽는다(결정 174 B4 · Rail과 같음). 눌러도 그대로
      aria-current={selected || undefined}
      data-selected={selected ? "true" : undefined}
      data-photo={load.state}
      className="kui-gallery-thumb"
      onClick={() => !selected && onSelect()}
    >
      <span className="kui-gallery-thumb-photo" aria-hidden="true">
        <PhotoFill
          alt=""
          fallbackIcon={fallbackIcon}
          load={load}
          imgRef={imgRef}
        />
      </span>
    </button>
  )
}

export function Gallery({
  label,
  images,
  index,
  defaultIndex = 0,
  onChange,
  ratio = "1:1",
  fallbackIcon,
  ...rest
}: GalleryProps) {
  const copy = useCopy()
  const id = useId()
  const n = images.length
  const [own, setOwn] = useState(defaultIndex)
  /** 빠지는 장 · 들어오는 장 · 들어오는 쪽(1 오른쪽에서 · -1 왼쪽에서) */
  const [move, setMove] = useState({ from: -1, to: -1, dir: 1, seq: 0 })
  const slides = useRef<(HTMLDivElement | null)[]>([])
  const moving = useRef<Animation[]>([])
  const touch = useRef<{ x: number; y: number } | null>(null)
  // 벗어난 index는 끝 장(05 40-20)
  const at = Math.max(0, Math.min(index ?? own, n - 1))

  // 그리기 전에 두 장을 건다 — 하던 모션은 끝 상태로 놓고 새로
  useLayoutEffect(() => {
    for (const a of moving.current) a.finish()
    moving.current = []
    const out = slides.current[move.from]
    const into = slides.current[move.to]
    if (
      !out ||
      !into ||
      out === into ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return
    // 300ms ease-out — 토큰 --kui-motion-slow-01 · --kui-ease-out-css(40:358)
    const timing = motion(into, "slow-01", "out-css")
    moving.current = [
      out.animate(
        [
          { transform: "translateX(0)", visibility: "visible" },
          {
            transform: `translateX(${-move.dir * 100}%)`,
            visibility: "visible",
          },
        ],
        timing
      ),
      into.animate(
        [
          { transform: `translateX(${move.dir * 100}%)` },
          { transform: "translateX(0)" },
        ],
        timing
      ),
    ]
  }, [move])

  if (n <= 1)
    return (
      <div {...domProps(rest, "gallery")} className="kui-gallery">
        <Photo
          src={images[0]?.large ?? null}
          alt={label}
          ratio={ratio}
          fallbackIcon={fallbackIcon}
          loading="eager"
          isPriority={n === 1}
        />
      </div>
    )

  const go = (to: number, dir: number) => {
    const next = (to + n) % n
    if (next === at) return
    setMove((m) => ({ from: at, to: next, dir, seq: m.seq + 1 }))
    if (index === undefined) setOwn(next)
    onChange?.(next)
  }
  const arrow = buttonAttrs({ variant: "outline", isIconOnly: true })

  return (
    <section
      {...domProps(rest, "gallery")}
      aria-roledescription={copy.gallery.carousel}
      aria-label={copy.gallery.label(label)}
      data-at={at + 1}
      className="kui-gallery"
      onKeyDown={(e) => {
        if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
        e.preventDefault()
        const dir = e.key === "ArrowRight" ? 1 : -1
        go(at + dir, dir)
      }}
    >
      <div
        className="kui-aspect kui-gallery-frame"
        data-ratio={ratio}
        data-round="card"
        data-slot="gallery-frame"
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse")
            touch.current = { x: e.clientX, y: e.clientY }
        }}
        onPointerUp={(e) => {
          const start = touch.current
          touch.current = null
          if (!start) return
          const dx = e.clientX - start.x
          if (
            Math.abs(dx) >= SWIPE &&
            Math.abs(dx) > Math.abs(e.clientY - start.y)
          )
            go(at + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1)
        }}
        onPointerCancel={() => (touch.current = null)}
      >
        <div
          id={`${id}-slides`}
          className="kui-gallery-track"
          data-slot="gallery-track"
        >
          {images.map((img, i) => (
            <Slide
              key={img.id}
              image={img}
              i={i}
              n={n}
              at={at}
              label={label}
              fallbackIcon={fallbackIcon}
              slideRef={(el) => {
                slides.current[i] = el
              }}
            />
          ))}
        </div>
        <button
          type="button"
          {...arrow}
          aria-label={copy.gallery.prev}
          aria-controls={`${id}-slides`}
          data-slot="gallery-prev"
          data-side="start"
          className="kui-button kui-gallery-arrow"
          onClick={() => go(at - 1, -1)}
        >
          <span className="kui-button-icon" aria-hidden="true">
            <ChevronLeft />
          </span>
        </button>
        <button
          type="button"
          {...arrow}
          aria-label={copy.gallery.next}
          aria-controls={`${id}-slides`}
          data-slot="gallery-next"
          data-side="end"
          className="kui-button kui-gallery-arrow"
          onClick={() => go(at + 1, 1)}
        >
          <span className="kui-button-icon" aria-hidden="true">
            <ChevronRight />
          </span>
        </button>
        {/* 보이는 위치 글은 낭독에서 숨김 — 둘러보기에서 장 이름과 같은 위치를 또 읽었다(결정 174 C11).
            옮길 때 알림은 숨긴 라이브 리전이 맡는다 — 첫 화면에는 비어 있어 읽지 않음 */}
        <p
          aria-hidden="true"
          data-slot="gallery-position"
          className="kui-gallery-position"
        >
          <span className="kui-sr-only">{copy.gallery.position}</span>
          {at + 1} / {n}
        </p>
        <span
          aria-live="polite"
          aria-atomic="true"
          data-slot="gallery-said"
          className="kui-sr-only"
        >
          {move.seq ? `${copy.gallery.position}${at + 1} / ${n}` : ""}
        </span>
      </div>
      <div
        role="group"
        aria-label={copy.gallery.picker}
        className="kui-gallery-thumbs"
        data-slot="gallery-thumbs"
      >
        {images.map((img, i) => (
          <Thumb
            key={img.id}
            image={img}
            i={i}
            selected={i === at}
            fallbackIcon={fallbackIcon}
            onSelect={() => go(i, i > at ? 1 : -1)}
          />
        ))}
      </div>
    </section>
  )
}
