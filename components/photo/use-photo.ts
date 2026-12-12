"use client"

// 사진 받기 상태(명세 89) — onError + 하이드레이션 후 이미 끝난 그림 확인(React가 하이드레이션 전에 난 error는 onError로 오지 않는다 · 대런 웹 product-photo.tsx:33-38).
// 서버 첫 렌더는 「image」 — 자바스크립트가 꺼져도 img가 alt와 함께 남는다(05 40-19)
import { useCallback, useEffect, useRef, useState } from "react"

export type PhotoState = "none" | "loading" | "image" | "failed"
export type PhotoLoad = {
  url: string | null
  state: PhotoState
  onLoad: () => void
  onError: () => void
}

export function usePhotoLoad(src: string | null | undefined) {
  const url = src || null
  const ref = useRef<HTMLImageElement>(null)
  const [seen, setSeen] = useState<{
    src: string | null
    state: "loading" | "image" | "failed"
  }>({ src: url, state: "image" })
  useEffect(() => {
    const img = ref.current
    if (!url || !img) return
    let live = true
    const set = (state: "loading" | "image" | "failed") => {
      if (live)
        setSeen((s) =>
          s.src === url && s.state === state ? s : { src: url, state }
        )
    }
    if (!img.complete) set("loading")
    else if (img.naturalWidth > 0) set("image")
    // 크기가 0 — 깨졌거나 크기 없는 SVG. decode가 가른다
    else
      img.decode().then(
        () => set("image"),
        () => set("failed")
      )
    return () => {
      live = false
    }
  }, [url])
  const onLoad = useCallback(() => setSeen({ src: url, state: "image" }), [url])
  const onError = useCallback(
    () => setSeen({ src: url, state: "failed" }),
    [url]
  )
  const state: PhotoState = !url
    ? "none"
    : seen.src === url
      ? seen.state
      : "image"
  // 그림 정보와 ref를 따로 준다 — ref가 든 객체를 그리는 중에 읽지 않게(react-hooks/refs)
  return [{ url, state, onLoad, onError }, ref] as const
}
