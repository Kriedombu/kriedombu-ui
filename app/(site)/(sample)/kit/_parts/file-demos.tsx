"use client"

// 견본 /kit/file-field의 클라이언트 조각 — 폼에서 보내 보기(템플릿 전용 · 실제로 올리지 않는다)
import { useState } from "react"
import { Button } from "@heroui/react"

import { FileField } from "@/components/kit/file-field"

export function FileFormDemo() {
  const [sent, setSent] = useState<string | null>(null)
  return (
    <form
      className="flex max-w-xl flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault()
        const file = new FormData(e.currentTarget).get("attachment")
        setSent(file instanceof File ? file.name : null)
      }}
    >
      <FileField
        name="attachment"
        label="신청서 파일"
        isRequired
        accept=".pdf,.jpg,.jpeg,.png"
        acceptLabel="PDF · JPG · PNG"
        maxSize={10 * 1024 * 1024}
        description="PDF · JPG · PNG, 10MB까지"
        onFilesChange={() => setSent(null)}
      />
      <Button type="submit" size="lg" className="self-start">
        보내기
      </Button>
      <p role="status" className="text-sm empty:hidden">
        {sent && `「${sent}」을(를) 보냈어요(견본 — 실제로 업로드하지 않아요).`}
      </p>
    </form>
  )
}
