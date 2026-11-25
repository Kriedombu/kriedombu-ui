"use client"

// 견본 /kit/card의 클라이언트 조각 — 카드 행동 칸의 단추(누르면 알림, 카드 링크로 가지 않는다) · 템플릿 전용
import { Button, toast } from "@heroui/react"
import { BellIcon } from "lucide-react"

export function NotifyButton({ title }: { title: string }) {
  return (
    <Button
      size="sm"
      variant="outline"
      aria-label={`${title} 알림 받기`}
      onPress={() =>
        toast.success("알림을 켰어요", {
          description: `「${title}」 소식이 오면 알려 드려요.`,
        })
      }
    >
      <BellIcon aria-hidden />
      알림 받기
    </Button>
  )
}
