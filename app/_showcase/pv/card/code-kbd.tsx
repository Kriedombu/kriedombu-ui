"use client"
import { Code, DetailList, Kbd } from "kriedombu-ui"

export default function Preview() {
  return (
    <DetailList
      items={[
        {
          label: "검색 열기",
          value: (
            <>
              <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>
            </>
          ),
        },
        {
          label: "저장",
          value: (
            <>
              <Kbd>Ctrl</Kbd> + <Kbd>S</Kbd>
            </>
          ),
        },
        { label: "창 닫기", value: <Kbd>Esc</Kbd> },
        { label: "문서 번호", value: <Code>DOC-2026-0142</Code> },
      ]}
    />
  )
}
