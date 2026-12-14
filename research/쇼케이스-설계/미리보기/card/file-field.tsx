"use client"
import { FileField } from "kriedombu-ui"

export default function Preview() {
  return (
    <FileField
      label="첨부 문서"
      accept=".pdf,.docx"
      acceptLabel="PDF · DOCX"
      maxSize={10 * 1024 * 1024}
      description="10MB까지 올릴 수 있습니다."
    />
  )
}
