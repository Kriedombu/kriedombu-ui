"use client"
// 꽉 채움 — 좁은 화면 · 짧은 폼의 주 버튼. fullWidth="narrow"면 부모가 480 아래일 때만 꽉 채운다
import { Button, Field, Stack } from "kriedombu-ui"

export const frame = "example"

export default function Example() {
  return (
    <Stack gap="card">
      <Field label="이메일" type="email" defaultValue="team@example.com" />
      <Button fullWidth>로그인 링크 받기</Button>
    </Stack>
  )
}
