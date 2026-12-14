"use client"
import { useEffect } from "react"
import { notify } from "kriedombu-ui"

// 앱 루트의 <Toaster />가 그린다 — 보통은 버튼의 onPress에서 notify를 부른다
export default function Preview() {
  useEffect(() => {
    const keys = [
      notify.info("새 댓글이 2개 있습니다", { timeout: 0 }),
      notify.success("보고서를 저장했습니다", {
        description: "팀원 4명에게 공유했습니다.",
        timeout: 0,
      }),
    ]
    return () => keys.forEach((k) => notify.close(k))
  }, [])
  return null
}
