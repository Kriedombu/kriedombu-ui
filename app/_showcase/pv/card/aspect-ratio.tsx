"use client"
import { AspectRatio, Photo, Row } from "kriedombu-ui"

const HILLS =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#e6e6e3"/><circle cx="280" cy="130" r="44" fill="#cbcbc6"/><path d="M0 280l120-130 90 100 70-60 120 120v90H0z" fill="#a8a8a2"/><path d="M0 330l160-80 240 100v50H0z" fill="#8e8e88"/></svg>`
  )

export default function Preview() {
  return (
    <Row gap="item" align="end" isWrap={false}>
      <AspectRatio ratio="3:4">
        <Photo
          src={HILLS}
          alt="3:4로 자른 풍경"
          ratio="fill"
          radius="none"
          fit="cover"
        />
      </AspectRatio>
      <AspectRatio ratio="1:1">
        <Photo
          src={HILLS}
          alt="1:1로 자른 풍경"
          ratio="fill"
          radius="none"
          fit="cover"
        />
      </AspectRatio>
      <AspectRatio ratio="16:9">
        <Photo
          src={HILLS}
          alt="16:9로 자른 풍경"
          ratio="fill"
          radius="none"
          fit="cover"
        />
      </AspectRatio>
    </Row>
  )
}
