"use client"
import { Row, Stack, SaveToggle } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="card">
      <Row gap="item" justify="center">
        <SaveToggle itemLabel="리넨 앞치마" />
        <SaveToggle itemLabel="유리 물병" defaultSelected />
      </Row>
      <Row gap="item" justify="center">
        <SaveToggle itemLabel="원목 도마" isDisabled />
        <SaveToggle itemLabel="면 행주" isDisabled defaultSelected />
      </Row>
    </Stack>
  )
}
