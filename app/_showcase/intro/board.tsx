"use client"

// 첫 화면의 실물 판 — 그림이 아니라 패키지 컴포넌트를 그대로 놓는다. 칸마다 무엇이 놓였는지 이름을 적고 그 컴포넌트 문서로 잇는다.
// 판 위 설정 줄(PlayControls)을 바꾸면 판 전체가 그 테마 · 밀도 · radius로 다시 그려진다
import { Fragment, useState, type ReactNode } from "react"
import Link from "next/link"
import { Plus } from "lucide-react"

import {
  Alert,
  Button,
  ButtonGroup,
  CellLink,
  Checkbox,
  DataTable,
  Field,
  Meter,
  RadioGroup,
  Row,
  Select,
  Stack,
  StatusBadge,
  Switch,
  Tabs,
  type Column,
} from "kriedombu-ui"

import { PlayControls, PlayScope } from "./play"

/** 칸 — 위에 놓인 컴포넌트 이름(문서 링크) · 아래 실물 */
export function Cell({
  names,
  area,
  children,
}: {
  /** [이름, 컴포넌트 주소] */
  names: readonly (readonly [string, string])[]
  area?: string
  children: ReactNode
}) {
  return (
    <div className="in-cell" data-area={area}>
      <p className="in-cell-n">
        {names.map(([name, slug], i) => (
          <Fragment key={name}>
            {i > 0 && <span aria-hidden="true"> · </span>}
            <Link href={`/components/${slug}`}>{name}</Link>
          </Fragment>
        ))}
      </p>
      {children}
    </div>
  )
}

type State = "검토 중" | "승인" | "작성 중" | "반려"
type Doc = {
  id: string
  name: string
  owner: string
  state: State
  day: string
}
const TONE = {
  "검토 중": "info",
  승인: "success",
  "작성 중": "neutral",
  반려: "danger",
} as const
const STATES: State[] = ["검토 중", "승인", "작성 중", "반려"]
const DOCS: Doc[] = [
  {
    id: "d1",
    name: "3분기 운영 보고서",
    owner: "김하늘",
    state: "검토 중",
    day: "2026.12.12",
  },
  {
    id: "d2",
    name: "신규 기능 기획서",
    owner: "이준호",
    state: "승인",
    day: "2026.12.11",
  },
  {
    id: "d3",
    name: "디자인 검토 회의록",
    owner: "박서연",
    state: "작성 중",
    day: "2026.12.10",
  },
  {
    id: "d4",
    name: "서비스 개선 제안",
    owner: "최민재",
    state: "반려",
    day: "2026.12.09",
  },
  {
    id: "d5",
    name: "팀 업무 분장표",
    owner: "정유진",
    state: "승인",
    day: "2026.12.08",
  },
]
const COLUMNS: Column<Doc>[] = [
  {
    id: "name",
    label: "문서 이름",
    isRowHeader: true,
    cell: (d) => <CellLink href="/components/data-table">{d.name}</CellLink>,
  },
  { id: "owner", label: "담당자", cell: (d) => d.owner },
  {
    id: "state",
    label: "상태",
    fit: STATES.map((s) => (
      <StatusBadge key={s} tone={TONE[s]}>
        {s}
      </StatusBadge>
    )),
    cell: (d) => <StatusBadge tone={TONE[d.state]}>{d.state}</StatusBadge>,
  },
  {
    id: "day",
    label: "수정일",
    isNowrap: true,
    isSortable: true,
    cell: (d) => d.day,
  },
]

const TEAM = [
  { value: "design", label: "디자인팀" },
  { value: "dev", label: "개발팀" },
  { value: "ops", label: "운영팀" },
]

function Documents() {
  const [selected, setSelected] = useState<string[]>(["d2"])
  return (
    <Stack gap="item">
      <DataTable
        label="문서 목록"
        variant="flush"
        columns={COLUMNS}
        rows={DOCS}
        defaultSort={{ column: "day", direction: "descending" }}
        rowName={(d) => d.name}
        selectionMode="multiple"
        selectedKeys={selected}
        onSelectionChange={setSelected}
      />
      <Row gap="item" justify="between">
        <span className="in-note">{selected.length}개 선택됨</span>
        <ButtonGroup>
          <Button
            size="sm"
            variant="outline"
            isDisabled={selected.length === 0}
            onPress={() => setSelected([])}
          >
            선택 해제
          </Button>
          <Button size="sm" isDisabled={selected.length === 0}>
            승인 요청
          </Button>
        </ButtonGroup>
      </Row>
    </Stack>
  )
}

export function Board() {
  return (
    <div className="in-board">
      <PlayControls idPrefix="hero" />
      <PlayScope>
        <div className="in-board-grid">
          <Cell
            area="form"
            names={[
              ["Field", "field"],
              ["Select", "select"],
              ["Switch", "switch"],
            ]}
          >
            <Stack gap="item">
              <Field
                label="프로젝트 이름"
                isRequired
                defaultValue="2027 상반기 계획"
                description="팀원 모두에게 보이는 이름입니다."
              />
              <Select label="담당 팀" options={TEAM} defaultValue="design" />
              <Switch
                defaultSelected
                description="새 댓글과 언급을 바로 알립니다"
              >
                이메일 알림
              </Switch>
            </Stack>
          </Cell>
          <Cell
            area="table"
            names={[
              ["DataTable", "data-table"],
              ["StatusBadge", "status-badge"],
              ["ButtonGroup", "button-group"],
            ]}
          >
            <Documents />
          </Cell>
          <Cell area="button" names={[["Button", "button"]]}>
            <Stack gap="item">
              <Row gap="item">
                <Button>저장</Button>
                <Button variant="secondary" startIcon={<Plus />}>
                  새 문서
                </Button>
                <Button variant="outline">취소</Button>
              </Row>
              <Row gap="item">
                <Button variant="ghost">더 보기</Button>
                <Button variant="danger">삭제</Button>
                <Button isPending pendingLabel="처리 중">
                  저장
                </Button>
              </Row>
            </Stack>
          </Cell>
          <Cell
            area="choice"
            names={[
              ["Checkbox", "checkbox"],
              ["RadioGroup", "radio-group"],
            ]}
          >
            <Row gap="section" align="start">
              <Stack gap="tight">
                <Checkbox defaultSelected>새 댓글</Checkbox>
                <Checkbox defaultSelected>나를 언급한 글</Checkbox>
                <Checkbox>주간 요약</Checkbox>
              </Stack>
              <RadioGroup
                label="보고서 주기"
                defaultValue="weekly"
                options={[
                  { value: "daily", label: "매일" },
                  { value: "weekly", label: "매주" },
                  { value: "monthly", label: "매월" },
                ]}
              />
            </Row>
          </Cell>
          <Cell
            area="status"
            names={[
              ["Tabs", "tabs"],
              ["Alert", "alert"],
              ["Meter", "meter"],
            ]}
          >
            <Tabs
              label="저장 공간"
              variant="underline"
              defaultSelectedKey="usage"
              items={[
                {
                  id: "usage",
                  label: "사용량",
                  content: (
                    <Stack gap="item">
                      <Meter
                        label="저장 공간"
                        value={42}
                        valueLabel="4.2GB / 10GB"
                      />
                      <Meter
                        label="팀원 자리"
                        value={8}
                        maxValue={10}
                        valueLabel="8 / 10명"
                        tone="warning"
                      />
                    </Stack>
                  ),
                },
                {
                  id: "notice",
                  label: "알림",
                  content: (
                    <Stack gap="tight">
                      <Alert
                        tone="success"
                        title="보고서를 팀에 공유했습니다"
                      />
                      <Alert
                        tone="warning"
                        title="저장 공간이 10% 남았습니다"
                      />
                    </Stack>
                  ),
                },
              ]}
            />
          </Cell>
        </div>
      </PlayScope>
    </div>
  )
}
