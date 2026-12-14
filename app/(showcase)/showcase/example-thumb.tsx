"use client"

import { useEffect, useRef, useState } from "react"

import { Photo } from "kriedombu-ui"

/** 실패로 보는 시간 — 화면에 들어온 뒤 이만큼 load가 없으면 대체 화면 */
const FAIL_MS = 20_000

/**
 * 예제 페이지 축소 미리보기(결정 203 — 사용자 판정 「가」 · 결정 204 — 링크 밖): 실제 예제 페이지를 iframe으로 그린다.
 * - 링크(LinkCard `<a>`) 안에 두지 않는다 — 대화형 콘텐츠(iframe)는 a 안에 둘 수 없다(HTML 콘텐츠 모델).
 *   카드 칸(div.relative) 안에서 LinkCard 형제로 두고, LinkCard의 빈 미리보기 자리(16:9) 위에 겹친다.
 *   위치는 카드 선 안쪽(1px) · 위 두 radius는 카드 radius − 1(card.css 세로 그림과 같은 값)
 * - 포인터가 지나간다(pointer-events: none) — 누르기 · 올림은 아래 카드 링크가 받는다
 * - 안을 조작 · 스크롤 · 포커스하지 못한다(inert · tabIndex -1) · 스크린 리더 밖(aria-hidden — 이름은 카드 링크가 가짐)
 * - 보일 때만 불러온다(loading="lazy")
 * - 카드 너비의 4배 화면으로 그린 뒤 ¼로 줄인다(CSS만 — 크기를 재지 않음)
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
    <div
      aria-hidden="true"
      inert
      data-testid="example-thumb"
      className="pointer-events-none absolute inset-x-px top-px aspect-video overflow-hidden rounded-t-[calc(var(--kui-card-r)-1px)]"
    >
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
          onLoad={onLoad}
          onError={() => setState("fail")}
          className="absolute top-0 left-0 h-[400%] w-[400%] origin-top-left scale-25 border-0"
        />
      )}
    </div>
  )
}
