"use client"
import { Row, Stack, ThemeToggle } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="card">
      <Row gap="item" justify="center">
        <ThemeToggle />
        <ThemeToggle variant="icon" />
      </Row>
      <ThemeToggle variant="row" />
    </Stack>
  )
}
