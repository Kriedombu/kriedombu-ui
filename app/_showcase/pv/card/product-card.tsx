"use client"
import { CardGrid, Price, ProductCard } from "kriedombu-ui"

/** 중립 그림 — 회색 바탕에 단색 도형(상품 사진 자리) */
const draw = (body: string) =>
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="#ececec"/>${body}</svg>`
  )
const MOUSE = draw(
  `<rect x="160" y="70" width="80" height="140" rx="40" fill="#bdbdbd"/><path d="M200 70v50" stroke="#9e9e9e" stroke-width="6"/>`
)
const STAND = draw(
  `<path d="M110 210l90-120 90 120z" fill="#c4c4c4"/><rect x="100" y="210" width="200" height="16" fill="#a6a6a6"/>`
)

export default function Preview() {
  return (
    <CardGrid photoRatio="16:9">
      <ProductCard
        href="#p-mouse"
        name="무선 마우스"
        photo={{ src: MOUSE }}
        price={<Price value="32,000원" />}
      />
      <ProductCard
        href="#p-stand"
        name="노트북 거치대"
        photo={{ src: STAND }}
        price={<Price value="45,000원" />}
      />
    </CardGrid>
  )
}
