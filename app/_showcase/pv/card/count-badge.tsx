"use client"
import { Bell, Mail, MessageSquare } from "lucide-react"
import {
  Button,
  CountBadge,
  CountBadgeAnchor,
  IconButton,
  Row,
  Stack,
} from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="section">
      <Row gap="card" justify="center">
        <CountBadgeAnchor count={3} label={(n) => `읽지 않은 알림 ${n}건`}>
          <IconButton label="알림" icon={<Bell />} variant="ghost" />
        </CountBadgeAnchor>
        <CountBadgeAnchor count={12} label={(n) => `읽지 않은 메일 ${n}건`}>
          <IconButton label="메일" icon={<Mail />} variant="ghost" />
        </CountBadgeAnchor>
        <CountBadgeAnchor count={120} label={(n) => `새 댓글 ${n}건`}>
          <IconButton label="댓글" icon={<MessageSquare />} variant="ghost" />
        </CountBadgeAnchor>
      </Row>
      <Row gap="item" justify="center">
        <Button variant="outline">
          필터 <CountBadge count={2} />
        </Button>
        <Button variant="outline">
          검토 요청 <CountBadge count={5} />
        </Button>
      </Row>
    </Stack>
  )
}
