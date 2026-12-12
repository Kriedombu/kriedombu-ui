// 화면6 · 화면6r 로그인(명세 70 화면6 · 판정 8A · 05 여쭘-1 · 70-2) — 가운데 한 패널(최대 400) · 바깥 --gut · 전체 높이 템플릿
// 배치 선택 ?layout=split(둘로 나눔 — 한쪽은 소개 글 영역, 부모 760부터 반반, 아래는 위아래). 로고는 패널 위(앱)
import type { Metadata } from "next"

import { screenCopy } from "@/lib/screens/screen-copy"

import { one, readState, type SearchParams } from "../../../_sample/states"
import { LoginForm } from "./login-form"

export const metadata: Metadata = { title: screenCopy.login.title }

/** 들어간 뒤 갈 곳 — 샘플 화면 안의 주소만 */
const safeNext = (v: string | undefined) =>
  v && /^\/screens\/[\w/?=&.-]*$/.test(v) && !v.startsWith("//") ? v : null

export default async function LoginPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const sp = await searchParams
  return (
    <LoginForm
      state={readState(sp)}
      next={safeNext(one(sp.next))}
      layout={one(sp.layout) === "split" ? "split" : "center"}
    />
  )
}
