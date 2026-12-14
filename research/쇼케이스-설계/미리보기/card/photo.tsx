"use client"
import { Photo, Row } from "kriedombu-ui"

// 받은 사진과 사진이 없을 때의 색 표지(placeholder tone · cover). 표지 글은 사진이 120px 이상일 때만 보인다 — 그래서 둘만 나란히
export const frame = "card"

const HILLS =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#e4e4e0"/><circle cx="215" cy="85" r="32" fill="#cbcbc6"/><path d="M0 230 L95 120 L150 185 L195 135 L300 230 L300 300 L0 300 Z" fill="#a6a6a0"/><path d="M0 255 L120 175 L300 260 L300 300 L0 300 Z" fill="#8c8c86"/></svg>',
  )

export default function Preview() {
  return (
    <Row gap="item" align="start" isWrap={false}>
      <Photo src={HILLS} alt="언덕 풍경" ratio="1:1" fit="cover" />
      <Photo
        src={null}
        alt="4분기 보고서 표지"
        ratio="1:1"
        placeholder="tone"
        seed="report-q4"
        cover={{ title: "4분기 보고서", sub: "기획팀" }}
      />
    </Row>
  )
}
