"use client"
import { Field, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="item">
      <Field
        label="팀 이름"
        showCount
        maxLength={20}
        defaultValue="디자인 시스템 운영팀"
      />
      <Field
        label="한 줄 소개"
        showCount
        countMax={20}
        defaultValue="일정과 문서를 한곳에서 함께 관리합니다"
      />
    </Stack>
  )
}
