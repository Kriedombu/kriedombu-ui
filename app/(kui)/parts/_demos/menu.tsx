"use client"

import { useState } from "react"
import { createPortal } from "react-dom"
import { Copy, Ellipsis, Pencil, Trash2, UserRound } from "lucide-react"
import {
  Button,
  ConfirmDialog,
  IconButton,
  Menu,
  Popover,
  Scope,
  Select,
  StatusBadge,
  Switch,
  notify,
  type MenuSection,
} from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

/** 계정 메뉴 — 로그인 · 승인 대기 · 손님 */
function Account({ kind }: { kind: "in" | "wait" | "guest" }) {
  const links = {
    in: ["마이페이지", "주문 내역", "견적 내역"],
    wait: ["마이페이지", "내 문의"],
    guest: ["로그인"],
  }[kind]
  const sections: MenuSection[] = [
    {
      id: "links",
      label: "계정",
      items: links.map((l, i) => ({
        id: l,
        label: l,
        href: `/parts/menu?to=${i + 1}`,
      })),
    },
    {
      id: "help",
      label: "고객센터",
      items: [{ id: "help", label: "고객센터" }],
    },
    // 손님에게는 없는 그룹 — 선이 겹치지 않는다
    {
      id: "out",
      label: "로그아웃",
      items: kind === "guest" ? [] : [{ id: "logout", label: "로그아웃" }],
    },
  ]
  return (
    <Menu
      trigger={
        <IconButton
          label={kind === "guest" ? "계정 메뉴" : "나란상사 계정 메뉴"}
          icon={<UserRound />}
          tooltip={false}
          data-testid={`account-${kind}`}
        />
      }
      label="계정 메뉴"
      header={
        kind === "guest"
          ? undefined
          : {
              label: "나란상사 김민지 님",
              badge:
                kind === "wait" ? (
                  <StatusBadge tone="warning">승인 대기</StatusBadge>
                ) : undefined,
            }
      }
      sections={sections}
      onAction={(id) => {
        if (id === "logout")
          notify.danger("로그아웃하지 못했습니다", { timeout: 0 })
      }}
    />
  )
}

function Row() {
  const [done, setDone] = useState("")
  const [opener, setOpener] = useState("")
  const [isOpen, setOpen] = useState(false)
  return (
    <div className="demo-row">
      <Menu
        trigger={
          <IconButton
            label="『택배박스』 행 메뉴"
            icon={<Ellipsis />}
            tooltip={false}
            data-testid="row"
          />
        }
        label="『택배박스』 행 메뉴"
        sections={[
          {
            id: "row",
            items: [
              { id: "edit", label: "수정", icon: <Pencil /> },
              { id: "copy", label: "복제", icon: <Copy /> },
              { id: "stop", label: "판매 중지", isDisabled: true },
              { id: "open", label: "Open in admin" },
              {
                id: "delete",
                label: "삭제",
                icon: <Trash2 />,
                tone: "danger",
              },
            ],
          },
        ]}
        onAction={(id, from) => {
          setDone(id)
          setOpener(from?.getAttribute("data-testid") ?? "")
          if (id === "delete") setOpen(true)
        }}
      />
      <TestOut data-testid="done">{done}</TestOut>
      <TestOut data-testid="opener">{opener}</TestOut>
      <ConfirmDialog
        isOpen={isOpen}
        onOpenChange={setOpen}
        title="택배박스를 삭제하시겠습니까?"
        action="삭제"
        onConfirm={() => {}}
      />
    </div>
  )
}

function Mode() {
  const [mode, setMode] = useState("light")
  return (
    <Menu
      trigger={
        <Button variant="outline" data-testid="mode">
          화면 모드
        </Button>
      }
      label="화면 모드"
      sections={[
        {
          id: "mode",
          label: "화면 모드",
          selectionMode: "single",
          items: [
            ["system", "시스템 설정"],
            ["light", "라이트"],
            ["dark", "다크"],
          ].map(([id, label]) => ({ id, label, isSelected: mode === id })),
        },
      ]}
      onAction={setMode}
    />
  )
}

const many = (n: number): MenuSection[] => [
  {
    id: "many",
    items: Array.from({ length: n }, (_, i) => ({
      id: `i${i}`,
      label: i === 0 ? KO60 : i === 1 ? EN60 : `항목 ${i + 1}`,
    })),
  },
]

function Controlled() {
  const [isOpen, setOpen] = useState(false)
  const [n, setN] = useState(0)
  return (
    <div className="demo-row">
      <Popover
        trigger={
          <Button variant="outline" data-testid="controlled">
            조절된 패널
          </Button>
        }
        title="조절된 패널"
        isOpen={isOpen}
        onOpenChange={(v) => {
          setOpen(v)
          setN((x) => x + 1)
        }}
      >
        <Button
          variant="outline"
          size="sm"
          data-testid="inside"
          onPress={() => setOpen(false)}
        >
          안에서 닫기
        </Button>
      </Popover>
      <TestOut data-testid="changes">{n}</TestOut>
    </div>
  )
}

/** 도면 위 기기 제어 카드 — 비모달(isNonModal) · 하나만 열기는 고른 기기 하나(isOpen) */
const DEVICES = [
  { id: "light", label: "조명 1", on: true },
  { id: "air", label: "냉난방 2", on: false },
  { id: "door", label: "출입문", on: true },
]

function DeviceCards() {
  const [open, setOpen] = useState<string | null>(null)
  const [log, setLog] = useState<string[]>([])
  return (
    <div className="demo-row" data-testid="plan">
      {DEVICES.map((d) => (
        <Popover
          key={d.id}
          isNonModal
          trigger={
            <Button variant="outline" data-testid={`dev-${d.id}`}>
              {d.label}
            </Button>
          }
          title={d.label}
          placement="bottom start"
          isOpen={open === d.id}
          onOpenChange={(v) => {
            setOpen((cur) => (v ? d.id : cur === d.id ? null : cur))
            setLog((x) => [...x, `${v ? "열림" : "닫힘"} ${d.id}`])
          }}
          data-testid={`card-${d.id}`}
        >
          <div className="demo-row">
            <StatusBadge tone={d.on ? "success" : "neutral"}>
              {d.on ? "켜짐" : "꺼짐"}
            </StatusBadge>
            <Button
              variant="outline"
              size="sm"
              data-testid={`toggle-${d.id}`}
              onPress={() => setLog((x) => [...x, `바꿈 ${d.id}`])}
            >
              {d.on ? "끄기" : "켜기"}
            </Button>
          </div>
        </Popover>
      ))}
      <span data-testid="blank">빈 곳</span>
      <TestOut data-testid="open-dev">{open ?? ""}</TestOut>
      <TestOut data-testid="dev-log">{log.join(" · ")}</TestOut>
    </div>
  )
}

/** 비모달 카드 안 컨트롤 — 스위치(누르면 숨은 input에 포커스) · 목록 · 알림(맨 위 층) · 앱이 띄운 층(맨 위 층 표지) */
function ControlCard() {
  const [open, setOpen] = useState(false)
  const [layer, setLayer] = useState(false)
  const [mode, setMode] = useState<string | null>("auto")
  return (
    <div className="demo-row">
      <Popover
        isNonModal
        trigger={
          <Button variant="outline" data-testid="ctl">
            회의실 설정
          </Button>
        }
        title="회의실 설정"
        placement="top"
        isOpen={open}
        onOpenChange={setOpen}
        data-testid="card-ctl"
      >
        <div className="demo-col">
          <Switch data-testid="ctl-light" defaultSelected>
            조명
          </Switch>
          <Switch data-testid="ctl-air">냉난방</Switch>
          <Select
            data-testid="ctl-mode"
            label="운전 방식"
            options={[
              { value: "auto", label: "자동" },
              { value: "cool", label: "냉방" },
              { value: "heat", label: "난방" },
            ]}
            value={mode}
            onChange={setMode}
          />
          <div className="demo-row">
            <Button
              variant="outline"
              size="sm"
              data-testid="ctl-toast"
              onPress={() =>
                notify.success("설정을 저장했습니다", { timeout: 0 })
              }
            >
              알림 띄우기
            </Button>
            <Button
              variant="outline"
              size="sm"
              data-testid="ctl-layer"
              onPress={() => setLayer(true)}
            >
              앱 층 띄우기
            </Button>
          </div>
        </div>
      </Popover>
      <span data-testid="ctl-blank">빈 곳</span>
      <TestOut data-testid="ctl-open">{open ? "열림" : "닫힘"}</TestOut>
      {layer &&
        // 앱이 카드 위에 띄운 층(어두운 막 · 안내 카드 등) — body 끝 포털 · React Aria 맨 위 층 표지
        createPortal(
          <div
            data-react-aria-top-layer
            data-testid="app-layer"
            className="demo-row"
            style={{
              position: "fixed",
              insetInline: 0,
              bottom: 0,
              padding: 16,
              background: "var(--overlay)",
              zIndex: 100,
            }}
          >
            앱 층
            <Button
              variant="outline"
              size="sm"
              data-testid="app-layer-close"
              onPress={() => setLayer(false)}
            >
              닫기
            </Button>
          </div>,
          document.body
        )}
    </div>
  )
}

export default function MenuDemo() {
  return (
    <>
      <Section id="popover" title="popover 패널">
        <div className="demo-row">
          <Popover
            trigger={
              <Button variant="outline" data-testid="popover">
                배송비 기준
              </Button>
            }
            title="배송비"
          >
            30만 원 넘으면 무료입니다.
          </Popover>
          <Popover
            trigger={
              <Button variant="outline" data-testid="untitled">
                제목 없는 패널
              </Button>
            }
            aria-label="설명"
            placement="end"
          >
            제목이 없으면 이름을 줍니다.
          </Popover>
          <Popover
            trigger={
              <Button variant="outline" data-testid="long-popover">
                긴 글
              </Button>
            }
            title={KO60}
          >
            {`${KO60} ${EN60}`}
          </Popover>
          <Controlled />
        </div>
      </Section>
      <Section
        id="tall-popover"
        title="몸통이 긴 패널 — 칸 높이를 넘으면 몸통만 스크롤(제목은 남음) · 넘칠 때만 Tab이 섬"
      >
        <div className="demo-row">
          <Popover
            trigger={
              <Button variant="outline" data-testid="tall-popover">
                이용 안내
              </Button>
            }
            title="이용 안내"
          >
            {Array.from({ length: 14 }, (_, i) => (
              <p key={i} style={{ margin: 0 }}>
                {i + 1}. {KO60}
              </p>
            ))}
          </Popover>
        </div>
      </Section>
      <Section
        id="non-modal"
        title="비모달 제어 카드 — 도면 · 지도 위 대상 하나(isNonModal)"
      >
        <DeviceCards />
      </Section>
      <Section
        id="non-modal-controls"
        title="비모달 카드 안 컨트롤 — 스위치 · 목록 · 알림 · 앱이 띄운 층(맨 위 층 안 누름은 바깥이 아님)"
      >
        <ControlCard />
      </Section>
      <Section id="row" title="행 메뉴 — 위험 항목 · 비활성 · 확인 다이얼로그">
        <Row />
      </Section>
      <Section id="account" title="계정 메뉴 — 로그인 · 승인 대기 · 손님">
        <div className="demo-row">
          <Account kind="in" />
          <Account kind="wait" />
          <Account kind="guest" />
        </div>
      </Section>
      <Section id="mode" title="선택이 있는 메뉴">
        <div className="demo-row">
          <Mode />
        </div>
      </Section>
      <Section id="many" title="항목 0 · 1 · 99 · 100">
        <div className="demo-row">
          {[0, 1, 99, 100].map((n) => (
            <Menu
              key={n}
              trigger={
                <Button variant="outline" data-testid={`many-${n}`}>
                  항목 {n}
                </Button>
              }
              label={`항목 ${n}`}
              sections={many(n)}
            />
          ))}
        </div>
      </Section>
      <Section id="edge" title="화면 끝">
        <div style={{ height: 500 }} />
        <div className="demo-row" style={{ justifyContent: "flex-end" }}>
          <Menu
            trigger={
              <Button variant="outline" data-testid="edge">
                오른쪽 아래
              </Button>
            }
            label="화면 끝 메뉴"
            placement="bottom start"
            sections={many(6)}
          />
        </div>
      </Section>
      <Section id="scope" title="roomy · 둥글게 · 다크 스코프에서 연 메뉴">
        <Scope density="roomy" radius="up" mode="dark">
          <div className="demo-row">
            <Menu
              trigger={
                <Button variant="outline" data-testid="scoped">
                  구역 메뉴
                </Button>
              }
              label="구역 메뉴"
              sections={many(3)}
            />
            <Popover
              trigger={
                <Button variant="outline" data-testid="scoped-popover">
                  구역 판
                </Button>
              }
              title="구역 판"
            >
              넉넉
            </Popover>
          </div>
        </Scope>
      </Section>
    </>
  )
}
