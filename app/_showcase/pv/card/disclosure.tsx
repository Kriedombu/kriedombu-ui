"use client"
import { DisclosureGroup, DisclosureItem } from "kriedombu-ui"

export default function Preview() {
  return (
    <DisclosureGroup
      variant="card"
      aria-label="자주 묻는 질문"
      defaultExpandedKeys={["due"]}
    >
      <DisclosureItem id="due" title="주간 보고서는 언제 마감됩니까?">
        매주 금요일 오후 6시에 마감합니다.
      </DisclosureItem>
      <DisclosureItem id="form" title="보고서 양식은 어디서 받습니까?">
        문서함의 양식 폴더에서 받을 수 있습니다.
      </DisclosureItem>
    </DisclosureGroup>
  )
}
