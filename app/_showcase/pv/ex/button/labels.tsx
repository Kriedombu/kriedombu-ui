"use client"
// 글이 바뀌는 버튼 — 나올 글을 labels로 알려 주면 바뀌어도 너비가 그대로다
import { useState } from "react"
import { Button } from "kriedombu-ui"

export const frame = "example"

export default function Example() {
  const [following, setFollowing] = useState(false)
  return (
    <Button
      variant={following ? "outline" : "primary"}
      labels={["팔로우", "팔로잉"]}
      onPress={() => setFollowing((v) => !v)}
    >
      {following ? "팔로잉" : "팔로우"}
    </Button>
  )
}
