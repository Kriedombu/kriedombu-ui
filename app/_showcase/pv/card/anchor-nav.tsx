"use client"
import { AnchorNav, BulletList, Row, SectionHead, Stack } from "kriedombu-ui"

// 세로 목차는 지금 읽는 섹션을 표시한다 — 오른쪽에 「사용법」 섹션이 보인다
export default function Preview() {
  return (
    <Row gap="card" align="start" isWrap={false}>
      <AnchorNav
        label="이 페이지 목차"
        orientation="vertical"
        items={[
          { id: "pv-overview", label: "개요" },
          { id: "pv-install", label: "설치" },
          { id: "pv-usage", label: "사용법" },
          { id: "pv-a11y", label: "접근성" },
        ]}
      />
      <Stack gap="item">
        <SectionHead id="pv-usage" title="사용법" level={3} />
        <BulletList
          items={["앱 레이아웃에 한 번 둡니다.", "제목에는 id를 붙입니다."]}
        />
      </Stack>
    </Row>
  )
}
