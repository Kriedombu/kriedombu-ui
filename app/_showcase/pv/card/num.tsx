"use client"
import { DetailList, EmptyValue, Num } from "kriedombu-ui"

export default function Preview() {
  return (
    <DetailList
      items={[
        { label: "전체 회원", value: <Num isStrong>12,480</Num> },
        { label: "이번 달 가입", value: <Num>1,204</Num> },
        { label: "휴면 회원", value: <Num>86</Num> },
        { label: "마지막 백업", value: <EmptyValue label="백업 기록 없음" /> },
      ]}
    />
  )
}
