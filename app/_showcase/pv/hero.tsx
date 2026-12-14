"use client"
// 홈 첫 화면 주석 그림(시안 전용 — data-pv-mark 래퍼는 라벨 자리를 재려고 둠)
import {
  Button,
  ButtonGroup,
  Field,
  PageHead,
  SegmentedControl,
  Stack,
  Switch,
} from "kriedombu-ui"

export const frame = "hero"

export default function Hero() {
  return (
    <Stack gap="card">
      <div data-pv-mark="PageHead">
        <PageHead
          title="프로젝트 설정"
          description="이름과 공개 범위, 알림을 정합니다."
        />
      </div>
      <div data-pv-mark="Field">
        <Field
          label="프로젝트 이름"
          defaultValue="2027 상반기 리뉴얼"
          description="팀원에게 보이는 이름입니다."
        />
      </div>
      <div data-pv-mark="SegmentedControl">
        <SegmentedControl
          label="공개 범위"
          defaultValue="team"
          options={[
            { value: "me", label: "나만" },
            { value: "team", label: "팀" },
            { value: "all", label: "전체" },
          ]}
        />
      </div>
      <div data-pv-mark="Switch">
        <Switch defaultSelected>새 댓글 알림 받기</Switch>
      </div>
      <div data-pv-mark="ButtonGroup">
        <ButtonGroup>
          <Button variant="outline">취소</Button>
          <Button>저장</Button>
        </ButtonGroup>
      </div>
    </Stack>
  )
}
