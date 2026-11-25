import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = { title: "페이지를 찾을 수 없습니다" }

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="demo-page">
      <h1 className="text-xl font-bold">페이지를 찾을 수 없습니다</h1>
      <p>주소가 바뀌었거나 삭제된 페이지입니다.</p>
      <Link href="/" className="underline">
        홈으로
      </Link>
    </main>
  )
}
