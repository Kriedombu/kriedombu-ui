"use client"
import { Quote, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="card">
      <Quote
        source={{
          label: "회의록 3페이지 원문 보기",
          href: "/minutes/1214#page-3",
        }}
      >
        다음 분기 목표는 신규 회원 2만 명입니다.
      </Quote>
      <Quote isGone source={{ label: "기획서 2페이지 원문 보기" }}>
        출시일은 3월 첫 주로 합니다.
      </Quote>
    </Stack>
  )
}
