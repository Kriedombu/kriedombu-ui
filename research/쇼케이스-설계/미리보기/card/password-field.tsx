"use client"
import { PasswordField, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="item">
      <PasswordField
        label="새 비밀번호"
        autoComplete="new-password"
        defaultValue="Spring-2026!"
        description="영문 · 숫자 · 기호를 섞어 10자 이상"
      />
      <PasswordField
        label="비밀번호 확인"
        autoComplete="new-password"
        defaultValue="Spring-2025!"
        errorMessage="비밀번호가 일치하지 않습니다."
      />
    </Stack>
  )
}
