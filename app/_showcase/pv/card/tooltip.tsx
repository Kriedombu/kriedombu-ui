"use client"
import { Download, Share2 } from "lucide-react"
import { Button, IconButton, Row, Tooltip } from "kriedombu-ui"

export default function Preview() {
  return (
    <Row gap="item" justify="center">
      <IconButton label="공유" icon={<Share2 />} />
      <IconButton label="내려받기" icon={<Download />} />
      <Tooltip content="이번 달에 남은 저장 공간은 2GB입니다.">
        <Button variant="outline" autoFocus>
          저장 공간
        </Button>
      </Tooltip>
    </Row>
  )
}
