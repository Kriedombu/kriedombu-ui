"use client"
import { Checkbox, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="tight">
      <Checkbox isIndeterminate>알림 모두 받기</Checkbox>
      <Checkbox defaultSelected>새 댓글</Checkbox>
      <Checkbox defaultSelected>나를 언급한 글</Checkbox>
      <Checkbox>주간 요약</Checkbox>
      <Checkbox isDisabled>보안 알림(끌 수 없음)</Checkbox>
    </Stack>
  )
}
