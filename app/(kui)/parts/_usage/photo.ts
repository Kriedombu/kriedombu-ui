// 사용법 — 사진(89-92 · 110) · 원문 docs/명세/40-카드-사진-배치-차트.md
import type { Usage } from "../usage.ts"

export const PHOTO: Record<string, Usage> = {
  photo: {
    when: "카드 · 줄 · 상세의 모든 사진 — 이미지 영역 안에, 없거나 받지 못하면 자리 표시자(상자 그림 · 시드 색 표지 · 줄무늬)",
    avoid: "사람은 Avatar · 여러 장은 Gallery",
    props: [
      { name: "src", of: "Photo", note: "주소 — 없으면 자리 표시자" },
      {
        name: "alt",
        of: "Photo",
        note: "대신 접근 가능한 이름(꾸밈이면 빈 글)",
      },
      {
        name: "ratio",
        of: "Photo",
        note: "1:1 · 4:5 · 2:3 · 3:4 · 4:3 · 16:9 · 16:10(화면 · 녹화 — 화면 캡처 · 움직이는 예시) · fill(비율 없이 부모 영역을 채움 — 부모에 높이가 있어야 함)",
      },
      {
        name: "placeholder",
        of: "Photo",
        note: "사진이 없을 때 — icon(기본) · tone(시드 색 — seed · 표지 글 cover { title, sub }) · stripes",
      },
      {
        name: "radius",
        of: "Photo",
        note: "photo(기본) · none(영역 끝까지 닿는 그림 — 감싸서 덮지 않음)",
      },
    ],
    code: `import { Photo } from "kriedombu-ui"

<Photo src={item.image} alt={item.name} ratio="4:5" />

<Photo src={book.cover} alt="" ratio="2:3" placeholder="tone" seed={book.id} cover={{ title: book.title, sub: book.author }} />

<Photo src={hero.image} alt="" ratio="fill" radius="none" placeholder="stripes" />`,
  },
  "aspect-ratio": {
    when: "안의 것을 정한 비율(1:1 · 4:5 · 2:3 · 3:4 · 4:3 · 16:9 · 16:10)로 자를 때 — 사진 · 자리 표시자",
    avoid: "그 밖의 비율(지도 · 21:9 동영상)은 앱",
    props: [
      {
        name: "ratio",
        of: "AspectRatio",
        note: "1:1 · 4:5 · 2:3 · 3:4 · 4:3 · 16:9 · 16:10(화면 · 녹화)",
      },
      { name: "radius", of: "AspectRatio", note: "radius — 카드와 같게" },
      { name: "role", of: "AspectRatio", note: "이미지면 img 역할" },
    ],
    code: `import { AspectRatio } from "kriedombu-ui"

<AspectRatio ratio="1:1">{media}</AspectRatio>`,
  },
  gallery: {
    when: "상품 상세의 큰 사진 한 장 + 좌우 버튼 + 위치 + 작은 사진 줄",
    avoid: "한 장이면 Photo · 카드 줄은 Rail",
    props: [
      {
        name: "images",
        of: "Gallery",
        note: "{ id, large, small } 목록",
      },
      { name: "label", of: "Gallery", note: "그룹 이름(상품 이름)" },
      { name: "ratio", of: "Gallery", note: "상품은 1:1 · 4:5" },
      { name: "onChange", of: "Gallery", note: "보는 사진이 바뀔 때" },
    ],
    code: `import { Gallery } from "kriedombu-ui"

<Gallery label="준마이 긴조 사진" images={images} ratio="4:5" />`,
  },
  rail: {
    when: "카드를 한 줄로 두고 가로로 넘길 때 — 추천 상품 줄",
    avoid: "다 보여야 하면 CardGrid",
    props: [
      { name: "title", of: "Rail", note: "줄 제목" },
      {
        name: "itemSize",
        of: "Rail",
        note: "항목 너비 — sm 160(기본) · md 200 · lg 240 · full 리스트 너비 전체(한 항목씩 — 배너)",
      },
      {
        name: "controls",
        of: "Rail",
        note: "이전 · 다음 버튼 위치 — header(기본) · footer(리스트 아래) · sides(리스트 양 끝 위에 겹침)",
      },
      { name: "hasDots", of: "Rail", note: "아래 점(위치)" },
      { name: "action", of: "Rail", note: "제목 행 오른쪽(「전체 보기」)" },
    ],
    code: `import { Rail } from "kriedombu-ui"

<Rail title="함께 보면 좋은 상품" itemSize="md" controls="sides">
  {cards}
</Rail>

<Rail title="안내" itemSize="full" controls="footer">
  {banners}
</Rail>`,
  },
  "photo-manager": {
    when: "어드민 상품 사진 — 업로드 · 순서 · 대표 · 변경 · 삭제(파일 저장은 앱)",
    avoid: "문서 파일은 FileField",
    props: [
      { name: "images", of: "PhotoManager", note: "지금 사진 목록" },
      { name: "cover", of: "PhotoManager", note: "대표 사진 id" },
      { name: "limit", of: "PhotoManager", note: "최대 장 수" },
      {
        name: "onUpload",
        of: "PhotoManager",
        note: "파일 하나를 앱이 저장하고 결과를 돌려줌",
      },
      {
        name: "onArrange",
        of: "PhotoManager",
        note: "순서 · 대표 · 삭제를 앱이 저장",
      },
    ],
    code: `import { PhotoManager } from "kriedombu-ui"

<PhotoManager label="상품 사진" images={images} cover={cover} onUpload={upload} onArrange={arrange} onReload={reload} />`,
  },
}
