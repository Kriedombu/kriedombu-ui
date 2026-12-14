import { notFound } from "next/navigation"

import { REVIEW_MODE } from "../../_review/mode"
import { PREVIEWS } from "../../_showcase/pv"
import "../../_showcase/showcase.css"

/** 문서 사이트 미리보기 그림을 찍는 경로(검토 빌드 · 개발 서버만 — scripts/showcase-pv.mjs shoot). 프레임: card 가운데 · 안쪽 16 /
 *  scene 위 정렬 · 안쪽 0 / hero 가운데 · 안쪽 24. 바탕은 미리보기 바탕(--background) */
export default async function PvPage({
  params,
}: {
  params: Promise<{ key: string[] }>
}) {
  if (!REVIEW_MODE) notFound()
  const { key } = await params
  const entry = PREVIEWS[key.join("/")]
  if (!entry) notFound()
  const { default: Preview } = await entry.load()
  return (
    <div className="sc-pv-frame" data-frame={entry.frame}>
      <div data-pv="">
        <Preview />
      </div>
    </div>
  )
}
