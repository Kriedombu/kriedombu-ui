"use client"
import { Bell, Copy, Pencil, Settings, Share2, Trash2, X } from "lucide-react"
import { IconButton, Row, Stack } from "kriedombu-ui"

export default function Preview() {
  return (
    <Stack gap="card">
      <Row gap="item" justify="center">
        <IconButton label="문서 수정" icon={<Pencil />} />
        <IconButton label="문서 복제" icon={<Copy />} />
        <IconButton label="문서 공유" icon={<Share2 />} />
        <IconButton label="문서 삭제" icon={<Trash2 />} tone="danger" />
      </Row>
      <Row gap="item" justify="center">
        <IconButton label="알림" icon={<Bell />} variant="ghost" />
        <IconButton label="설정" icon={<Settings />} variant="ghost" />
        <IconButton label="닫기" icon={<X />} variant="ghost" />
      </Row>
    </Stack>
  )
}
