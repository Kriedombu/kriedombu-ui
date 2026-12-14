"use client"
import { Stack, Truncate, Wrap } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="item">
      <Truncate>
        2026년 하반기 회원 가입 흐름 개선을 위한 사용성 조사 결과 보고서
        최종본.pdf
      </Truncate>
      <Truncate lines={2}>
        신규 회원이 가입 첫 주에 겪는 어려움을 인터뷰와 화면 기록으로
        정리했습니다. 단계별로 이탈한 이유와 고칠 순서를 함께 적었습니다.
      </Truncate>
      <Wrap>
        https://docs.example.com/projects/annual-report/2026/attachments/survey-results-final
      </Wrap>
    </Stack>
  )
}
