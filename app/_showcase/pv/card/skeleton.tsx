"use client"
import { Row, Skeleton, SkeletonGroup, Stack } from "kriedombu-ui"

const ROWS = ["a", "b", "c"]

export default function Preview() {
  return (
    <SkeletonGroup label="팀원 목록을 불러오는 중">
      <Stack gap="card">
        {ROWS.map((id) => (
          <Row key={id} gap="item" isWrap={false}>
            <Skeleton shape="circle" width="40px" />
            <Skeleton lines={2} width="240px" />
          </Row>
        ))}
      </Stack>
    </SkeletonGroup>
  )
}
