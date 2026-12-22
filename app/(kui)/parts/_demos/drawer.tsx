"use client"

import { useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Filter, Menu as MenuIcon, Search } from "lucide-react"
import {
  Alert,
  AppLink,
  Button,
  Checkbox,
  Drawer,
  IconButton,
  Panel,
  Scope,
  SearchField,
  ThemeToggle,
} from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const LINK = "flex items-center"
/** 앱의 링크 컴포넌트를 거치지 않는 링크 — 문서를 새로 연다 */
const PLAIN = "/parts/drawer?to=2"
const OTHER = "/parts/button"
const line = { minHeight: 40 }

function Filters({ count }: { count?: number }) {
  const [on, setOn] = useState({ stock: true, bundle: false })
  const n = 24 - (on.stock ? 4 : 0) - (on.bundle ? 8 : 0)
  return (
    <Drawer
      trigger={
        <Button
          variant="outline"
          data-testid={count === undefined ? "filter" : `count-${count}`}
        >
          필터
        </Button>
      }
      placement="right"
      title="필터"
      count={count}
      footer={
        <>
          <Button
            variant="outline"
            onPress={() => setOn({ stock: false, bundle: false })}
          >
            초기화
          </Button>
          <Button slot="close">{n}개 보기</Button>
        </>
      }
    >
      <div className="demo-col">
        <Checkbox
          isSelected={on.stock}
          onChange={(stock) => setOn({ ...on, stock })}
        >
          재고 있음만
        </Checkbox>
        <Checkbox
          isSelected={on.bundle}
          onChange={(bundle) => setOn({ ...on, bundle })}
        >
          묶음 할인
        </Checkbox>
      </div>
    </Drawer>
  )
}

function MenuDrawer({
  id,
  closeOnLink,
}: {
  id: string
  closeOnLink?: boolean
}) {
  const [sent, setSent] = useState(0)
  return (
    <div className="demo-row">
      <Drawer
        trigger={
          <IconButton
            label="메뉴 열기"
            icon={<MenuIcon />}
            data-testid={id}
            tooltip={false}
          />
        }
        size="menu"
        title="메뉴"
        closeOnLink={closeOnLink}
      >
        <nav aria-label="드로어 메뉴">
          <ul>
            <li>
              <AppLink
                href="/parts/drawer?to=1"
                className={LINK}
                style={line}
                data-testid={`${id}-link`}
              >
                상품 목록
              </AppLink>
            </li>
            <li>
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- 테스트 대상: 링크 컴포넌트를 거치지 않고 문서를 새로 여는 링크(Next 16.5 린트는 상수 href도 봄) */}
              <a
                href={PLAIN}
                className={LINK}
                style={line}
                data-testid={`${id}-plain`}
              >
                주문 내역
              </a>
            </li>
          </ul>
        </nav>
        <ThemeToggle variant="row" data-testid={`${id}-mode`} />
        <form
          data-testid={`${id}-form`}
          onSubmit={(e) => {
            e.preventDefault()
            setSent((x) => x + 1)
          }}
        >
          <Button type="submit" variant="outline">
            검색
          </Button>
        </form>
        <form method="get" action="/parts/drawer">
          <input type="hidden" name="q" value="box" />
          <Button type="submit" variant="outline" data-testid={`${id}-get`}>
            주소로 보내기
          </Button>
        </form>
      </Drawer>
      <TestOut data-testid={`${id}-sent`}>{sent}</TestOut>
    </div>
  )
}

/** 너비마다 다른 드로어 — 숨긴 쪽은 defaultOpen이어도 열리지 않는다 */
function Twin() {
  const first = useSearchParams().get("first") === "1"
  return (
    <>
      <style>{`.demo-narrow{display:none}@media (max-width:767px){.demo-narrow{display:block}.demo-wide{display:none}}`}</style>
      <nav aria-label="넓은 너비 메뉴" className="demo-wide">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- 테스트 대상: 넓은 너비에서 문서를 새로 여는 링크(Next 16.5 린트는 상수 href도 봄) */}
        <a
          href={OTHER}
          style={{ display: "inline-block", minHeight: 24 }}
          data-testid="wide-link"
        >
          버튼
        </a>
      </nav>
      <div className="demo-narrow">
        <Drawer
          trigger={
            <Button variant="outline" data-testid="narrow">
              좁은 너비 드로어
            </Button>
          }
          title="좁은 너비 드로어"
          defaultOpen={first}
        >
          좁은 너비
        </Drawer>
      </div>
      <div className="demo-wide">
        <Drawer
          trigger={
            <Button variant="outline" data-testid="wide">
              넓은 너비 드로어
            </Button>
          }
          title="넓은 너비 드로어"
          placement="right"
          defaultOpen={first}
        >
          넓은 너비
        </Drawer>
      </div>
    </>
  )
}

/** 헤더 검색 — 돋보기 버튼 → 위에서 내려오는 드로어. 앱이 검색을 받으면(onSearch) 보낼 때 닫히고 연 버튼으로 */
function HeaderSearch() {
  const [q, setQ] = useState("")
  return (
    <div
      className="demo-row"
      style={{
        justifyContent: "space-between",
        padding: "var(--kui-space-2) var(--kui-gut)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <span data-slot="demo-brand">가게 이름</span>
      <Drawer
        trigger={
          <IconButton
            label="검색 열기"
            icon={<Search />}
            data-testid="top"
            tooltip={false}
          />
        }
        placement="top"
        title="사이트 검색"
      >
        <SearchField
          label="사이트 검색"
          placeholder="상품 이름"
          autoFocus
          onSearch={(text) => setQ(text)}
          data-testid="top-field"
        />
      </Drawer>
      <TestOut data-testid="top-sent">{q}</TestOut>
    </div>
  )
}

/** 자바스크립트가 없어도 — 주소로 보내는 검색(GET) */
function HeaderSearchGet() {
  return (
    <div className="demo-row">
      <Drawer
        trigger={
          <Button variant="outline" data-testid="top-get">
            주소로 검색
          </Button>
        }
        placement="top"
        title="주소로 검색"
        footer={<Button slot="close">닫기</Button>}
      >
        <SearchField
          label="주소로 검색"
          action="/parts/drawer"
          data-testid="top-get-field"
        />
      </Drawer>
    </div>
  )
}

function Controlled() {
  const [isOpen, setOpen] = useState(false)
  return (
    <div className="demo-row">
      <Button
        variant="outline"
        data-testid="outside"
        onPress={() => setOpen(true)}
      >
        바깥에서 열기
      </Button>
      <Drawer isOpen={isOpen} onOpenChange={setOpen} title="바깥에서 연 드로어">
        본문
      </Drawer>
    </div>
  )
}

/** 목록 항목에서 연 드로어 — 닫으며 그 항목을 삭제하면 연 버튼이 사라진다. 포커스는 returnFocus(지금 탭) */
function RowsReturn() {
  const [rows, setRows] = useState(["가", "나"])
  const [openRow, setOpenRow] = useState<string | null>(null)
  const tab = useRef<HTMLButtonElement>(null)
  return (
    <div className="demo-col">
      <div className="demo-row">
        <Button ref={tab} variant="outline" data-testid="rows-tab">
          전체 주문
        </Button>
      </div>
      {rows.map((r) => (
        <div key={r} className="demo-row">
          <span>{r} 주문</span>
          <Button
            variant="outline"
            size="sm"
            data-testid={`rows-${r}`}
            onPress={() => setOpenRow(r)}
          >
            {r} 상세
          </Button>
        </div>
      ))}
      <Drawer
        isOpen={openRow !== null}
        onOpenChange={(v) => {
          if (!v) setOpenRow(null)
        }}
        placement="right"
        title={`${openRow ?? ""} 주문 상세`}
        returnFocus={tab}
        footer={
          <Button
            variant="danger"
            data-testid="rows-remove"
            onPress={() => {
              setRows((x) => x.filter((y) => y !== openRow))
              setOpenRow(null)
            }}
          >
            주문 삭제
          </Button>
        }
      >
        주문 내용
      </Drawer>
    </div>
  )
}

export default function DrawerDemo() {
  return (
    <>
      <Section id="filter" title="필터 드로어(오른쪽)">
        <div className="demo-row">
          <Filters />
        </div>
      </Section>
      <Section id="count" title="적용된 필터 수">
        <div className="demo-row">
          {[0, 1, 99, 100].map((n) => (
            <Filters key={n} count={n} />
          ))}
          <Drawer
            trigger={
              <IconButton
                label="필터"
                icon={<Filter />}
                data-testid="count-icon"
              />
            }
            title="필터"
            count={3}
          >
            조건 셋
          </Drawer>
        </div>
      </Section>
      <Section id="menu" title="메뉴 드로어(왼쪽)">
        <MenuDrawer id="menu" />
        <MenuDrawer id="stay" closeOnLink={false} />
      </Section>
      <Section id="twin" title="너비마다 다른 드로어">
        <Twin />
      </Section>
      <Section
        id="top"
        title="위에서 여는 드로어 — 헤더 검색(placement top)"
        note="너비 100% · 높이는 내용만큼(85dvh까지) · 아래 radius만. 연 뒤 포커스는 검색 입력 칸(autoFocus)"
      >
        <HeaderSearch />
        <HeaderSearchGet />
      </Section>
      <Section id="outside" title="바깥에서 연 드로어">
        <Controlled />
      </Section>
      <Section
        id="rows-return"
        title="목록 항목에서 연 드로어 — 항목이 지워지면 returnFocus"
        note="연 버튼이 사라지면 포커스는 returnFocus로 갑니다(없으면 첫 메뉴 링크 · 본문)"
      >
        <RowsReturn />
      </Section>
      <Section
        id="wide"
        title="넓은 드로어(size wide)"
        note="640 · 좁은 화면은 85%. 표 · 긴 상세처럼 panel이 좁을 때"
      >
        <div className="demo-row">
          <Drawer
            trigger={
              <Button variant="outline" data-testid="size-wide">
                넓은 상세
              </Button>
            }
            placement="right"
            size="wide"
            title="주문 상세"
          >
            {Array.from({ length: 8 }, (_, i) => (
              <p key={i}>{`${KO60} ${EN60}`}</p>
            ))}
          </Drawer>
        </div>
      </Section>
      <Section
        id="inner"
        title="드로어 안의 패널 · 얼럿"
        note="패널은 선 · 바탕을 떼어 드로어의 한 구역이 됩니다. 얼럿은 상태 색 바탕을 그대로 둡니다"
      >
        <Drawer
          trigger={
            <Button variant="outline" data-testid="inner">
              패널이 든 드로어
            </Button>
          }
          size="panel"
          title="주문 상세"
          data-testid="inner-drawer"
        >
          <Alert
            data-testid="inner-alert"
            tone="info"
            title="결제 대기 중입니다"
          />
          <Panel data-testid="inner-panel" title="배송지">
            서울시 중구 세종대로 110
          </Panel>
        </Drawer>
      </Section>
      <Section id="long" title="긴 본문">
        <div className="demo-row">
          {(["menu", "panel"] as const).map((size) => (
            <Drawer
              key={size}
              trigger={
                <Button variant="outline" data-testid={`long-${size}`}>
                  {size} 100줄
                </Button>
              }
              size={size}
              title={KO60}
              footer={
                <>
                  <Button variant="outline">초기화</Button>
                  <Button slot="close">100개 보기</Button>
                </>
              }
            >
              {Array.from({ length: 100 }, (_, i) => (
                <p key={i}>{i % 10 ? `줄 ${i + 1}` : `${KO60} ${EN60}`}</p>
              ))}
            </Drawer>
          ))}
        </div>
      </Section>
      <Section id="scope" title="roomy · 둥글게 스코프에서 연 드로어">
        <Scope density="roomy" radius="up">
          <div className="demo-row">
            <Drawer
              trigger={
                <Button variant="outline" data-testid="scoped">
                  넉넉 패널
                </Button>
              }
              title="넉넉 패널"
            >
              본문
            </Drawer>
            <Drawer
              trigger={
                <Button variant="outline" data-testid="scoped-menu">
                  넉넉 메뉴
                </Button>
              }
              size="menu"
              title="넉넉 메뉴"
            >
              본문
            </Drawer>
          </div>
        </Scope>
      </Section>
    </>
  )
}
