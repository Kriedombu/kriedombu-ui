"use client"
import {
  Button,
  Field,
  Panel,
  Stack,
  StickyBar,
  Switch,
  TextArea,
} from "kriedombu-ui"

export const frame = "scene"

export default function Preview() {
  return (
    <Stack gap="card">
      <Panel title="프로젝트 설정">
        <Stack gap="section">
          <Field
            label="프로젝트 이름"
            name="name"
            defaultValue="2026 연간 보고서"
          />
          <TextArea
            label="설명"
            name="description"
            defaultValue="팀이 함께 쓰는 보고서 초안과 자료를 모읍니다."
          />
          <Switch defaultSelected>새 댓글 알림 받기</Switch>
          <Switch>주간 요약 메일 받기</Switch>
        </Stack>
      </Panel>
      <StickyBar position="fixed" changed={2} summaryNote="이름 · 알림">
        <Button variant="outline">취소</Button>
        <Button>저장</Button>
      </StickyBar>
    </Stack>
  )
}
