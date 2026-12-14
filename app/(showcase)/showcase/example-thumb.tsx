"use client"

import { useEffect, useRef, useState } from "react"

import { Photo } from "kriedombu-ui"

/** 실패로 보는 시간 — 화면에 들어온 뒤 이만큼 load가 없으면 대체 화면 */
const FAIL_MS = 20_000

/**
 * 예제 페이지 축소 미리보기(결정 203 — 사용자 판정 「가」): 실제 예제 페이지를 iframe으로 그린다.
 * - 보일 때만 불러온다(loading="lazy")
 * - 카드 너비의 4배 화면으로 그린 뒤 ¼로 줄인다(CSS만 — 크기를 재지 않음)
 * - 안을 조작 · 스크롤하지 못한다(inert · 포인터 없음 · 포커스 밖 · 스크린 리더 밖) — 카드 전체가 링크(LinkCard)
 * - 불러오지 못하면(오류 · 시간 넘김 · main 없음) 대체 화면(Photo 자리 표시자)
 */
export function ExampleThumb({ slug, title }: { slug: string; title: string }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [state, setState] = useState<"loading" | "ok" | "fail">("loading")
  useEffect(() => {
    if (state !== "loading") return
    const t = window.setTimeout(() => setState("fail"), FAIL_MS)
    return () => window.clearTimeout(t)
  }, [state])
  const onLoad = () => {
    const doc = frame.current?.contentDocument
    setState(doc?.querySelector("main") ? "ok" : "fail")
  }
  return (
    <div className="relative aspect-video overflow-hidden">
      {state === "fail" ? (
        <Photo
          src={null}
          alt=""
          ratio="fill"
          fallbackText={`${title} 미리보기를 불러오지 못했습니다`}
        />
      ) : (
        <iframe
          ref={frame}
          src={`/examples/${slug}`}
          title={`${title} 미리보기`}
          loading="lazy"
          tabIndex={-1}
          aria-hidden="true"
          inert
          onLoad={onLoad}
          onError={() => setState("fail")}
          className="pointer-events-none absolute top-0 left-0 h-[400%] w-[400%] origin-top-left scale-25 border-0"
        />
      )}
    </div>
  )
}
