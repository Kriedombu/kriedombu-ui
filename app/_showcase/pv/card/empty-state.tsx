"use client"
import { Button, EmptyState } from "kriedombu-ui"

export default function Preview() {
  return (
    <EmptyState
      title="아직 만든 프로젝트가 없습니다"
      description="프로젝트를 만들어 팀과 문서를 함께 정리하십시오."
      actions={<Button>프로젝트 만들기</Button>}
    />
  )
}
