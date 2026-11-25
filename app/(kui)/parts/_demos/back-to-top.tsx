"use client"

import { useState } from "react"
import { BackToTop, Button } from "kriedombu-ui"

import { Section } from "./_section"

export default function BackToTopDemo() {
  const [toast, setToast] = useState(false)
  const [bar, setBar] = useState(false)
  return (
    <>
      <Section id="first" title="내려온 뒤에 오른쪽 아래에 보입니다">
        <div className="demo-row">
          <Button
            variant="outline"
            data-testid="first"
            onPress={() => setBar((v) => !v)}
          >
            아래 막대
          </Button>
          <Button variant="outline" onPress={() => setToast((v) => !v)}>
            알림
          </Button>
        </div>
      </Section>
      <Section id="lines" title="긴 목록">
        <ol>
          {Array.from({ length: 90 }, (_, i) => (
            <li key={i} className="flex min-h-10 items-center justify-between">
              <span>상품 {i + 1}</span>
              <a
                href={`#item-${i}`}
                data-testid={`item-${i}`}
                className="inline-flex min-h-6 min-w-6 items-center underline"
              >
                보기 {i + 1}
              </a>
            </li>
          ))}
        </ol>
      </Section>
      {toast && (
        <div
          data-slot="toast"
          data-testid="toast"
          className="fixed end-4 bottom-4 z-50 w-72 border bg-(--overlay) p-4"
        >
          저장했습니다
        </div>
      )}
      {bar && (
        <div
          data-float-avoid=""
          data-testid="bar"
          className="fixed inset-x-0 bottom-0 z-30 h-18 border-t bg-(--surface) p-4"
        >
          합계 1,284,500원
        </div>
      )}
      <BackToTop data-testid="btt" />
    </>
  )
}
