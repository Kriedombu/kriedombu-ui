"use client"
import { MultiSelect, Stack } from "kriedombu-ui"

const CHANNELS = [
  { value: "email", label: "이메일" },
  { value: "push", label: "앱 푸시" },
  { value: "sms", label: "문자" },
  { value: "chat", label: "메신저" },
]

export default function Preview() {
  return (
    <Stack gap="item">
      <MultiSelect
        label="알림 받을 곳"
        description="여러 곳을 선택할 수 있습니다"
        options={CHANNELS}
        defaultValue={["email", "push"]}
      />
      <MultiSelect
        label="참여 팀"
        options={[
          { value: "design", label: "디자인팀" },
          { value: "dev", label: "개발팀" },
          { value: "ops", label: "운영팀" },
        ]}
        defaultValue={["design", "dev", "ops"]}
        formatValue={(v) => `${v.length}개 팀 선택`}
      />
    </Stack>
  )
}
