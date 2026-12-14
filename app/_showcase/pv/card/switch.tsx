"use client"
import { Stack, Switch } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="item">
      <Switch defaultSelected description="새 댓글과 언급을 바로 알립니다">
        이메일 알림
      </Switch>
      <Switch description="오후 10시부터 오전 8시까지 알림을 멈춥니다">
        방해 금지 시간
      </Switch>
      <Switch defaultSelected isDisabled>
        보안 알림
      </Switch>
    </Stack>
  )
}
