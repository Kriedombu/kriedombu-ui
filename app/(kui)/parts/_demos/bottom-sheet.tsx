"use client"

import { useRef, useState } from "react"
import {
  AppLink,
  BottomSheet,
  Button,
  Checkbox,
  ConfirmDialog,
  FormDialog,
  Scope,
} from "kriedombu-ui"

import { DemoField } from "./_field"
import { EN60, KO60, Section } from "./_section"

function Filters({ id, hasHandle }: { id: string; hasHandle?: boolean }) {
  const [on, setOn] = useState(true)
  return (
    <BottomSheet
      trigger={
        <Button variant="outline" data-testid={id}>
          필터 {id}
        </Button>
      }
      title="필터"
      hasHandle={hasHandle}
      footer={
        <>
          <Button variant="outline" onPress={() => setOn(false)}>
            초기화
          </Button>
          <Button slot="close">{on ? 20 : 24}개 보기</Button>
        </>
      }
    >
      <div className="demo-col">
        <Checkbox isSelected={on} onChange={setOn}>
          재고 있음만
        </Checkbox>
        <DemoField label="검색어" name={`${id}-q`} />
        <AppLink
          href="/parts/bottom-sheet?to=1"
          data-testid={`${id}-link`}
          style={{ display: "inline-block", minHeight: 24 }}
        >
          전체 보기
        </AppLink>
      </div>
    </BottomSheet>
  )
}

/** 목록 항목에서 연 시트 — 닫으며 그 항목을 삭제하면 연 버튼이 사라진다. 포커스는 returnFocus(지금 탭) */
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
      <BottomSheet
        isOpen={openRow !== null}
        onOpenChange={(v) => {
          if (!v) setOpenRow(null)
        }}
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
      </BottomSheet>
    </div>
  )
}

export default function BottomSheetDemo() {
  return (
    <>
      <Section id="filter" title="필터 시트 — 손잡이와 ×">
        <div className="demo-row">
          <Filters id="filter" />
          <Filters id="plain" hasHandle={false} />
        </div>
      </Section>
      <Section id="long" title="긴 본문">
        <BottomSheet
          trigger={
            <Button variant="outline" data-testid="long">
              100줄
            </Button>
          }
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
        </BottomSheet>
      </Section>
      <Section id="never" title="시트로 바뀌지 않는 다이얼로그">
        <div className="demo-row">
          <ConfirmDialog
            trigger={
              <Button variant="outline" data-testid="confirm">
                확인 다이얼로그
              </Button>
            }
            title="확인 다이얼로그는 가운데"
            action="확인"
            onConfirm={() => {}}
          />
          <FormDialog
            trigger={
              <Button variant="outline" data-testid="form">
                입력 다이얼로그
              </Button>
            }
            title="입력 다이얼로그도 가운데"
            onSubmit={() => {}}
          >
            <DemoField label="이름" name="never-name" />
          </FormDialog>
        </div>
      </Section>
      <Section
        id="rows-return"
        title="목록 항목에서 연 시트 — 항목이 지워지면 returnFocus"
        note="연 버튼이 사라지면 포커스는 returnFocus로 갑니다(없으면 첫 메뉴 링크 · 본문)"
      >
        <RowsReturn />
      </Section>
      <Section id="scope" title="roomy 스코프에서 연 시트">
        <Scope density="roomy">
          <BottomSheet
            trigger={
              <Button variant="outline" data-testid="scoped">
                넉넉
              </Button>
            }
            title="넉넉 시트"
          >
            본문
          </BottomSheet>
        </Scope>
      </Section>
    </>
  )
}
