"use client"
import { Button, Field, FormDialog } from "kriedombu-ui"

export default function Preview() {
  return (
    <FormDialog
      defaultOpen
      trigger={<Button variant="outline">이름 변경</Button>}
      title="폴더 이름 변경"
      onSubmit={(e) => e.preventDefault()}
    >
      <Field
        label="폴더 이름"
        name="folder"
        defaultValue="2026 연간 보고서"
        isRequired
      />
    </FormDialog>
  )
}
