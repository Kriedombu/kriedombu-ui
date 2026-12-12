"use client"

import { useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import {
  Button,
  Popover,
  Scope,
  Toaster,
  notify,
  useNotify,
  usePageVar,
} from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

/** 스코프 안에서 호출하는 것 — 스코프의 밀도 · 테마를 물려받는다 */
function InScope({ id }: { id: string }) {
  const here = useNotify()
  return (
    <Button
      variant="outline"
      data-testid={id}
      onPress={() => here.success("스코프에서 저장했습니다", { timeout: 0 })}
    >
      스코프에서 띄우기
    </Button>
  )
}

/** 아래에 sticky 바 56 — 높이를 --kui-float-h에 적는다(114 usePageVar · 토스트 card가 그만큼 올라감 05 50-15) */
function FloatBar() {
  const ref = useRef<HTMLDivElement>(null)
  usePageVar("--kui-float-h", ref)
  return (
    <div
      ref={ref}
      data-testid="float-bar"
      data-print-hide=""
      style={{
        position: "fixed",
        insetInline: 0,
        bottom: 0,
        zIndex: 30,
        boxSizing: "border-box",
        height: 56,
        background: "var(--surface)",
        borderTop: "1px solid var(--border)",
      }}
    />
  )
}

export default function ToastDemo() {
  const twice = useSearchParams().get("twice")
  const [closed, setClosed] = useState(0)
  const [floating, setFloating] = useState(false)
  const last = useRef("")
  const onClose = () => setClosed((n) => n + 1)
  return (
    <>
      {twice && <Toaster />}
      <Section id="kinds" title="종류 넷">
        <div className="demo-row">
          <Button
            variant="outline"
            data-testid="success"
            onPress={() =>
              (last.current = notify.success("저장했습니다", { onClose }))
            }
          >
            성공
          </Button>
          <Button
            variant="outline"
            data-testid="info"
            onPress={() => notify.info("새 단가가 적용되었습니다", { onClose })}
          >
            정보
          </Button>
          <Button
            variant="outline"
            data-testid="warning"
            onPress={() =>
              notify.warning("한도가 얼마 남지 않았습니다", { onClose })
            }
          >
            주의
          </Button>
          <Button
            variant="outline"
            data-testid="danger"
            onPress={() =>
              (last.current = notify.danger("저장하지 못했습니다", {
                description: "다시 시도해 주십시오.",
                onClose,
              }))
            }
          >
            실패(닫을 때까지 남음)
          </Button>
          <TestOut data-testid="closed">{closed}</TestOut>
        </div>
      </Section>
      <Section id="link" title="링크 · 설명">
        <div className="demo-row">
          <Button
            variant="outline"
            data-testid="link"
            onPress={() =>
              notify.success("장바구니에 담았습니다", {
                link: { href: "/parts/button", label: "장바구니 보기" },
                onClose,
              })
            }
          >
            성공 + 링크
          </Button>
          <Button
            variant="outline"
            data-testid="full"
            onPress={() =>
              notify.success("견적을 요청했습니다", {
                description: "담당자가 하루 안에 답합니다.",
                link: { href: "/parts/button", label: "견적 보기" },
                timeout: 0,
              })
            }
          >
            성공 + 설명 + 링크
          </Button>
          <Button
            variant="outline"
            data-testid="all"
            onPress={() => {
              notify.info("정보 알림입니다", {
                description: "설명",
                timeout: 0,
              })
              notify.warning("주의 알림입니다", {
                description: "설명",
                timeout: 0,
              })
              notify.success("성공 알림입니다", {
                description: "설명",
                timeout: 60000,
              })
            }}
          >
            남는 것 셋
          </Button>
        </div>
      </Section>
      <Section id="long" title="긴 글">
        <div className="demo-row">
          <Button
            variant="outline"
            data-testid="ko"
            onPress={() =>
              notify.danger(KO60, {
                description: KO60,
                link: { href: "/parts/button", label: KO60 },
              })
            }
          >
            한글 60자
          </Button>
          <Button
            variant="outline"
            data-testid="en"
            onPress={() =>
              notify.danger(EN60, {
                description: EN60,
                link: { href: "/parts/button", label: EN60 },
              })
            }
          >
            영문 60자
          </Button>
        </div>
      </Section>
      <Section id="many" title="여럿">
        <div className="demo-row">
          {[3, 4, 100].map((n) => (
            <Button
              key={n}
              variant="outline"
              data-testid={`burst-${n}`}
              onPress={() => {
                for (let i = 1; i <= n; i++)
                  notify.success(`저장했습니다 ${i}`, { onClose })
              }}
            >
              성공 {n}
            </Button>
          ))}
          <Button
            variant="outline"
            data-testid="mixed"
            onPress={() => {
              notify.success("짧은 알림", { timeout: 1000 })
              notify.warning("긴 알림", { timeout: 2500 })
              notify.info("링크 알림", {
                timeout: 60000,
                link: { href: "/parts/button", label: "보기" },
              })
            }}
          >
            시간이 다른 셋
          </Button>
          <Button
            variant="outline"
            data-testid="fails"
            onPress={() => {
              for (let i = 1; i <= 3; i++) notify.danger(`실패 ${i}`)
              notify.success("그래도 저장했습니다", { timeout: 60000 })
            }}
          >
            실패 셋 + 성공
          </Button>
          <Button
            variant="outline"
            data-testid="hidden-run"
            onPress={() => {
              notify.success("가려진 알림", { timeout: 1500 })
              for (let i = 1; i <= 3; i++)
                notify.info(`보이는 알림 ${i}`, { timeout: 1500 })
            }}
          >
            가려진 것 하나
          </Button>
          <Button
            variant="outline"
            data-testid="close"
            onPress={() => notify.close(last.current)}
          >
            마지막 것 닫기
          </Button>
          <Button
            variant="outline"
            data-testid="clear"
            onPress={() => notify.clear()}
          >
            모두 닫기
          </Button>
        </div>
      </Section>
      <Section id="scope" title="밀도 · 테마 물려받기">
        <div className="demo-row">
          <Scope density="roomy">
            <InScope id="roomy" />
          </Scope>
          <Scope theme="admin" mode="dark">
            <InScope id="admin-dark" />
          </Scope>
          <InScope id="here" />
          <Button
            variant="outline"
            data-testid="plain"
            onPress={() =>
              notify.success("밖에서 저장했습니다", { timeout: 0 })
            }
          >
            밖에서 띄우기
          </Button>
        </div>
      </Section>
      <Section id="over" title="다이얼로그 위 · 하단 바 위">
        <div className="demo-row">
          <Popover
            title="남은 한도"
            trigger={
              <Button variant="outline" data-testid="pop">
                popover
              </Button>
            }
          >
            <Button
              variant="outline"
              data-testid="pop-toast"
              onPress={() =>
                notify.success("다이얼로그에서 저장했습니다", { timeout: 0 })
              }
            >
              다이얼로그에서 띄우기
            </Button>
          </Popover>
          <Button
            variant="outline"
            data-testid="float"
            onPress={() => setFloating((v) => !v)}
          >
            하단 바 56
          </Button>
        </div>
      </Section>
      {floating && <FloatBar />}
    </>
  )
}
