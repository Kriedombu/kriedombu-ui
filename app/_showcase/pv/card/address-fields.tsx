"use client"
import { AddressFields, FormFrame, FormSection } from "kriedombu-ui"

export const frame = "scene"

export default function Preview() {
  return (
    <FormFrame aria-label="근무지">
      <FormSection title="근무지 주소">
        <AddressFields
          postcode={{ open: async () => {} }}
          defaultValue={{
            zip: "12345",
            address: "서울특별시 중구 예시로 12",
            detail: "3층 회의실",
          }}
        />
      </FormSection>
    </FormFrame>
  )
}
