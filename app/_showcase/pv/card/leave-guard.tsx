"use client"
import {
  Button,
  Field,
  Row,
  Stack,
  leaveTo,
  requestLeave,
  useLeaveGuard,
} from "kriedombu-ui"

// 앱 루트 레이아웃의 <LeaveGuard />가 다이얼로그를 그린다 — 찍기 도구가 export const press의 버튼(「목록으로」)을 실제로 누른다
export const press = "목록으로"
const leave = () => requestLeave(() => leaveTo("/"))

export default function Preview() {
  useLeaveGuard({ isDirty: true })
  return (
    <Stack gap="card">
      <Field
        label="보고서 제목"
        name="title"
        defaultValue="3분기 보고서 초안"
      />
      <Row justify="end">
        <Button variant="outline" onPress={leave}>
          목록으로
        </Button>
      </Row>
    </Stack>
  )
}
