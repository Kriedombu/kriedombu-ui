"use client"
import { LinkCard, Photo } from "kriedombu-ui"

/** 중립 그림 — 회색 바탕에 문서 한 장(단색 도형) */
const DOC =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="#ececec"/><rect x="120" y="80" width="160" height="240" fill="#c4c4c4"/><path d="M150 140h100M150 180h100M150 220h70" stroke="#9e9e9e" stroke-width="10"/></svg>`
  )

export default function Preview() {
  return (
    <LinkCard
      href="#guide"
      orientation="horizontal"
      media={<Photo src={DOC} alt="" ratio="1:1" />}
      eyebrow="안내"
      title="새 보고서 양식 사용법"
      description="주간 보고서를 새 양식으로 쓰는 차례를 안내합니다"
    />
  )
}
