"use client"
import { BottomSheet, Button, RadioGroup } from "kriedombu-ui"

export default function Preview() {
  return (
    <BottomSheet
      defaultOpen
      trigger={<Button variant="outline">정렬</Button>}
      title="정렬"
    >
      <RadioGroup
        label="정렬 기준"
        isLabelHidden
        name="sort"
        options={[
          { value: "updated", label: "최근 수정순" },
          { value: "name", label: "이름순" },
          { value: "created", label: "만든 날짜순" },
        ]}
        defaultValue="updated"
      />
    </BottomSheet>
  )
}
