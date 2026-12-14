"use client"
import { ButtonLink, DetailList, FileValue } from "kriedombu-ui"

export default function Preview() {
  return (
    <DetailList
      items={[
        {
          label: "계획서",
          value: (
            <FileValue
              name="2027-상반기-계획서.pdf"
              size="1.2MB"
              actions={
                <ButtonLink
                  href="#"
                  download
                  size="sm"
                  variant="outline"
                  aria-label="2027-상반기-계획서.pdf 다운로드"
                >
                  다운로드
                </ButtonLink>
              }
            />
          ),
        },
        {
          label: "회의록",
          value: <FileValue name="12월-정기회의.docx" size="240KB" isLocked />,
        },
      ]}
    />
  )
}
