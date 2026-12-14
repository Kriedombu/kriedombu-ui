"use client"
import { BulletList, Panel, PrevNext } from "kriedombu-ui"

export default function Preview() {
  return (
    <Panel
      title="주간 회의록"
      headingLevel={3}
      description="12월 9일 · 참석 6명"
      actions={
        <PrevNext
          total={24}
          value={8}
          prevHref="/minutes/7"
          nextHref="/minutes/9"
        />
      }
    >
      <BulletList
        items={["배포 일정을 확정했습니다.", "검토 담당을 정했습니다."]}
      />
    </Panel>
  )
}
