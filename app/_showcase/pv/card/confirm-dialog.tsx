"use client"
import { Button, ConfirmDialog } from "kriedombu-ui"

export default function Preview() {
  return (
    <ConfirmDialog
      defaultOpen
      trigger={<Button variant="danger">문서 삭제</Button>}
      title="문서를 삭제하시겠습니까?"
      notes={["삭제한 문서는 되돌릴 수 없습니다."]}
      action="삭제"
      tone="danger"
      onConfirm={() => {}}
    />
  )
}
