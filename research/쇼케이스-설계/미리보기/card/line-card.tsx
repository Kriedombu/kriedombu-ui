"use client"
import { LineCard, LineCardList, Photo, QuantityField } from "kriedombu-ui"

/** 중립 그림 — 회색 바탕에 쌓인 종이 묶음(단색 도형) */
const PAPER =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="#ececec"/><rect x="100" y="150" width="200" height="140" fill="#bdbdbd"/><rect x="100" y="120" width="200" height="40" fill="#d6d6d6"/><path d="M100 200h200M100 240h200" stroke="#a6a6a6" stroke-width="4"/></svg>`
  )

export default function Preview() {
  return (
    <LineCardList
      label="구매 요청 품목"
      lines={[{ id: "paper", name: "A4 복사용지 500매" }]}
      onRemove={() => true}
      onUndo={() => true}
      renderLine={(l) => (
        <LineCard
          media={<Photo src={PAPER} alt="" ratio="1:1" />}
          code="OF-0412"
          title={l.name}
          description="5묶음 · 묶음 4,800원"
          quantity={
            <QuantityField itemName={l.name} defaultValue={5} minValue={1} />
          }
          amount="24,000원"
        />
      )}
    />
  )
}
