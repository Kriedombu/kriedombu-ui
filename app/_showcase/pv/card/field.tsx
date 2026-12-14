"use client"
import { Field, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="item">
      <Field
        label="프로젝트 이름"
        isRequired
        defaultValue="2027 상반기 계획"
        description="팀원 모두에게 보이는 이름입니다."
      />
      <Field
        label="담당자 이메일"
        type="email"
        defaultValue="planning@"
        errorMessage="이메일 형식이 아닙니다."
      />
    </Stack>
  )
}
