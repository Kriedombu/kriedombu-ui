"use client"
// 되돌릴 수 없는 일 — danger는 그 일 하나에만, 설명과 함께
import { Button, Panel } from "kriedombu-ui"

export const frame = "example"

export default function Example() {
  return (
    <Panel
      title="프로젝트 삭제"
      description="문서 128개와 댓글이 모두 지워지고 되돌릴 수 없습니다."
    >
      <Button variant="danger">프로젝트 삭제</Button>
    </Panel>
  )
}
