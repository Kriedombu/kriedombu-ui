"use client"
import { SearchField } from "kriedombu-ui"

const KINDS = [
  { id: "all", label: "전체" },
  { id: "title", label: "제목" },
  { id: "author", label: "작성자" },
]

export default function Preview() {
  return (
    <SearchField
      label="문서 검색"
      layout="inside"
      fields={KINDS}
      field="title"
      value="분기 보고서"
      placeholder="제목 · 작성자"
      resultText="12건"
    />
  )
}
