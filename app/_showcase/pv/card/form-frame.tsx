"use client"
import { Button, Field, FormFrame, FormSection } from "kriedombu-ui"

export default function Preview() {
  return (
    <FormFrame
      aria-label="팀 정보"
      actions={
        <>
          <Button variant="outline">취소</Button>
          <Button type="submit">저장</Button>
        </>
      }
    >
      <FormSection title="팀 정보">
        <Field label="팀 이름" isRequired defaultValue="기획팀" />
      </FormSection>
    </FormFrame>
  )
}
