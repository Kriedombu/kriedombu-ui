"use client"
import { Code, CopyButton, DetailList, DetailRow } from "kriedombu-ui"

export default function Preview() {
  return (
    <DetailList variant="boxed">
      <DetailRow
        label="초대 코드"
        value={<Code>K7Q29X</Code>}
        action={
          <CopyButton
            value="K7Q29X"
            size="sm"
            accessibleLabel="초대 코드 복사"
          />
        }
      />
      <DetailRow
        label="프로젝트 키"
        value={<Code>PRJ2048</Code>}
        action={
          <CopyButton
            value="PRJ2048"
            size="sm"
            accessibleLabel="프로젝트 키 복사"
          />
        }
      />
    </DetailList>
  )
}
