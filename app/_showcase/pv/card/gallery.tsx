"use client"
import {
  DetailList,
  DetailPage,
  Gallery,
  type GalleryImage,
} from "kriedombu-ui"

export const frame = "scene"

const draw = (body: string, bg: string) =>
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="${bg}"/>${body}</svg>`
  )
// 중립 단색 도형 다섯 장 — 방 · 창 · 탁자 같은 추상
const SHOTS = [
  draw(
    `<rect x="60" y="150" width="280" height="40" fill="#a8a8a2"/><rect x="90" y="190" width="16" height="70" fill="#8e8e88"/><rect x="294" y="190" width="16" height="70" fill="#8e8e88"/><rect x="120" y="50" width="160" height="70" fill="#cbcbc6"/>`,
    "#e6e6e3"
  ),
  draw(
    `<rect x="70" y="50" width="120" height="160" fill="#cbcbc6"/><rect x="210" y="50" width="120" height="160" fill="#cbcbc6"/><rect x="0" y="230" width="400" height="70" fill="#a8a8a2"/>`,
    "#ebebe8"
  ),
  draw(
    `<circle cx="200" cy="140" r="70" fill="#a8a8a2"/><rect x="0" y="230" width="400" height="70" fill="#8e8e88"/>`,
    "#e2e2df"
  ),
  draw(
    `<rect x="50" y="70" width="300" height="150" fill="#cbcbc6"/><rect x="70" y="90" width="260" height="110" fill="#a8a8a2"/>`,
    "#e8e8e5"
  ),
  draw(
    `<path d="M0 230l100-90 80 60 70-50 150 80v70H0z" fill="#a8a8a2"/>`,
    "#e4e4e1"
  ),
]
const IMAGES: GalleryImage[] = SHOTS.map((src, i) => ({
  id: `room-${i + 1}`,
  large: src,
  small: src,
}))

export default function Preview() {
  return (
    <DetailPage
      headerAt="aside"
      asideWidth="half"
      header={{
        title: "3층 대회의실",
        description: "화상 회의 장비가 있는 회의실입니다.",
      }}
      aside={
        <DetailList
          items={[
            { label: "수용 인원", value: "12명" },
            { label: "위치", value: "본관 3층" },
            { label: "장비", value: "화면 2대 · 마이크" },
            { label: "예약", value: "2시간 단위" },
          ]}
        />
      }
    >
      <Gallery label="3층 대회의실 사진" images={IMAGES} ratio="4:3" />
    </DetailPage>
  )
}
