"use client"

// 누르면 다음 그림에서 던진다 — 사건 처리기 안의 throw는 오류 경계가 잡지 않으므로(React) 상태를 바꿔 그리는 중에 던진다
import { useState } from "react"
import { Button, ButtonGroup, FocusPage, Prose } from "kriedombu-ui"

import { screenCopy } from "@/lib/screens/screen-copy"

const c = screenCopy.fail

function Boom(): never {
  throw new Error("데모 — 그리다 실패(오류 화면 테스트)")
}

export function FailDemo() {
  const [boom, setBoom] = useState(false)
  return (
    <FocusPage header={{ title: c.title, description: c.description }}>
      {boom && <Boom />}
      <ButtonGroup>
        <Button data-testid="boom" onPress={() => setBoom(true)}>
          {c.boom}
        </Button>
        <Button
          data-testid="global-boom"
          variant="outline"
          onPress={() => window.dispatchEvent(new Event("kui-global-boom"))}
        >
          {c.globalBoom}
        </Button>
      </ButtonGroup>
      <Prose>
        <p>{c.globalNote}</p>
      </Prose>
    </FocusPage>
  )
}
