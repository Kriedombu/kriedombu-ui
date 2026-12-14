"use client"
import { Button, Row, SectionHead, Stack, Stepper } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="card">
      <Stepper
        label="가입 단계"
        steps={[
          {
            id: "terms",
            label: "약관 동의",
            state: "done",
            href: "/join/terms",
          },
          { id: "me", label: "내 정보", state: "done", href: "/join/me" },
          { id: "team", label: "팀 설정", state: "now" },
          { id: "start", label: "시작", state: "todo" },
        ]}
      />
      <SectionHead
        title="팀 설정"
        level={3}
        description="함께 일할 팀 이름을 정합니다."
      />
      <Row justify="end">
        <Button variant="outline">이전</Button>
        <Button>다음</Button>
      </Row>
    </Stack>
  )
}
