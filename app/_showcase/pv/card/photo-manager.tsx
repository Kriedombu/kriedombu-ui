"use client"
import {
  OverviewPage,
  Panel,
  PhotoManager,
  type ManagedImage,
  type PhotoResult,
} from "kriedombu-ui"

export const frame = "scene"

const draw = (body: string, bg: string) =>
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="${bg}"/>${body}</svg>`
  )
const IMAGES: ManagedImage[] = [
  {
    key: "hall",
    src: draw(
      `<rect x="30" y="100" width="140" height="20" fill="#a8a8a2"/><rect x="60" y="30" width="80" height="40" fill="#cbcbc6"/>`,
      "#e6e6e3"
    ),
  },
  {
    key: "window",
    src: draw(
      `<rect x="30" y="30" width="60" height="90" fill="#cbcbc6"/><rect x="110" y="30" width="60" height="90" fill="#cbcbc6"/><rect x="0" y="150" width="200" height="50" fill="#a8a8a2"/>`,
      "#ebebe8"
    ),
  },
  {
    key: "screen",
    src: draw(
      `<rect x="30" y="40" width="140" height="80" fill="#a8a8a2"/><rect x="90" y="120" width="20" height="40" fill="#8e8e88"/>`,
      "#e2e2df"
    ),
  },
]
// 앱이 파일을 저장하고 결과를 돌려주는 자리 — 미리보기는 지금 목록 그대로
const saved = async (): Promise<PhotoResult> => ({
  ok: true,
  images: IMAGES,
  cover: "hall",
})

export default function Preview() {
  return (
    <OverviewPage width="wide" header={{ title: "회의실 정보" }}>
      <Panel>
        <PhotoManager
          label="회의실 사진"
          title="회의실 사진"
          description="첫 사진이 목록의 대표 사진으로 보입니다."
          images={IMAGES}
          cover="hall"
          limit={5}
          onUpload={saved}
          onArrange={saved}
          onReload={saved}
        />
      </Panel>
    </OverviewPage>
  )
}
