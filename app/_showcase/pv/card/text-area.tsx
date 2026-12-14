"use client"
import { TextArea } from "kriedombu-ui"

export default function Preview() {
  return (
    <TextArea
      label="회의 메모"
      rows={4}
      defaultValue={
        "다음 주 화요일까지 일정 초안을 공유합니다.\n각 팀은 담당 항목을 확인해 주십시오.\n보고서 양식은 지난 분기와 같습니다."
      }
      description="참석자 모두에게 보입니다."
    />
  )
}
