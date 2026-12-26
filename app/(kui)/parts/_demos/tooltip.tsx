"use client"

import { useEffect, useState } from "react"
import { Info, Search } from "lucide-react"
import {
  Button,
  ConfirmDialog,
  Drawer,
  FormDialog,
  IconButton,
  Scope,
  Tooltip,
  Truncate,
} from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

/** 접은 사이드 내비게이션의 패턴 — 기다림 0 · 오른쪽 8 · 이름과 같은 글이라 잇지 않는다 */
function Rail({ isOpen }: { isOpen: boolean }) {
  return (
    <nav
      aria-label={isOpen ? "펼친 메뉴" : "접은 메뉴"}
      data-testid={isOpen ? "rail-open" : "rail"}
      style={{ width: 200, height: 160, overflowY: "auto" }}
    >
      {Array.from({ length: 12 }, (_, i) => (
        <Tooltip
          key={i}
          content={`메뉴 ${i + 1}`}
          delay={0}
          placement="end"
          offset={8}
          describes={false}
          isDisabled={isOpen}
        >
          <a
            href="#rail"
            data-testid={`${isOpen ? "o" : "r"}${i}`}
            style={{ display: "block", minHeight: 40 }}
          >
            메뉴 {i + 1}
          </a>
        </Tooltip>
      ))}
    </nav>
  )
}

/** 단축키(/)로 여는 위 드로어 — 연 버튼에 마우스를 둔 채 열면 버튼이 가려진다(드로어 밖은 inert) */
function ShortcutDrawer() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.defaultPrevented) return
      const t = e.target as HTMLElement
      if (t.closest("input, textarea, [contenteditable]")) return
      e.preventDefault()
      setOpen(true)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])
  return (
    <div className="demo-row">
      <IconButton
        label="검색 열기(/)"
        icon={<Search />}
        variant="outline"
        data-testid="search-open"
        onPress={() => setOpen(true)}
      />
      <Drawer
        placement="top"
        title="검색"
        isOpen={open}
        onOpenChange={setOpen}
        data-testid="search-drawer"
      >
        찾을 말을 넣습니다.
      </Drawer>
    </div>
  )
}

export default function TooltipDemo() {
  const [n, setN] = useState(0)
  return (
    <>
      <Section id="basic" title="아이콘 버튼 · 설명">
        <div className="demo-row">
          <Tooltip content="이번 달에 남은 주문 한도입니다.">
            <Button
              variant="outline"
              data-testid="described"
              onPress={() => setN((x) => x + 1)}
            >
              주문 한도
            </Button>
          </Tooltip>
          <TestOut data-testid="pressed">{n}</TestOut>
          <IconButton
            label="한도 설명"
            icon={<Info />}
            variant="ghost"
            data-testid="named"
          />
          <Tooltip content="꺼진 툴팁" isDisabled>
            <Button variant="outline" data-testid="off">
              꺼진 툴팁
            </Button>
          </Tooltip>
          <Button variant="outline" data-testid="after">
            다음 버튼
          </Button>
        </div>
      </Section>
      <Section id="sides" title="위치 넷">
        <div className="demo-row" style={{ justifyContent: "center" }}>
          {(["top", "bottom", "start", "end"] as const).map((p) => (
            <Tooltip key={p} content={`${p} 위치`} placement={p}>
              <Button variant="outline" data-testid={`side-${p}`}>
                {p}
              </Button>
            </Tooltip>
          ))}
        </div>
      </Section>
      <Section id="rail" title="접은 메뉴 · 펼친 메뉴">
        <div className="demo-row">
          <Rail isOpen={false} />
          <Rail isOpen />
        </div>
      </Section>
      <Section id="cut" title="잘린 글">
        <div className="demo-col" style={{ maxWidth: 200 }}>
          <Truncate data-testid="cut">{KO60}</Truncate>
          <Truncate data-testid="uncut">짧은 글</Truncate>
        </div>
      </Section>
      <Section id="long" title="긴 글">
        <div className="demo-row">
          <Tooltip content={`${KO60} ${EN60}`}>
            <Button variant="outline" data-testid="long">
              긴 툴팁
            </Button>
          </Tooltip>
        </div>
      </Section>
      <Section
        id="dialogs"
        title="툴팁이 달린 버튼으로 여는 다이얼로그 · 다이얼로그 안의 툴팁"
      >
        <div className="demo-row">
          <ConfirmDialog
            trigger={
              <IconButton
                label="삭제"
                icon={<Info />}
                data-testid="open-dialog"
              />
            }
            title="삭제하시겠습니까?"
            action="삭제"
            onConfirm={() => {}}
          />
          <FormDialog
            kind="info"
            trigger={
              <Button variant="outline" data-testid="open-info">
                안내
              </Button>
            }
            title="안내"
          >
            <IconButton
              label="다이얼로그 안 설명"
              icon={<Info />}
              data-testid="in-dialog"
            />
          </FormDialog>
        </div>
      </Section>
      <Section
        id="shortcut-drawer"
        title="단축키로 여는 드로어 — 가려진 연 버튼의 툴팁은 곧바로 닫히고 첫 Esc는 드로어가 받음"
      >
        <ShortcutDrawer />
      </Section>
      <Section id="scope" title="roomy · 다크 스코프">
        <Scope density="roomy" radius="up" mode="dark">
          <Tooltip content="스코프의 툴팁">
            <Button variant="outline" data-testid="scoped">
              스코프
            </Button>
          </Tooltip>
        </Scope>
      </Section>
    </>
  )
}
