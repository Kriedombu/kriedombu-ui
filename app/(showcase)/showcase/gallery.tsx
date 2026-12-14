"use client"

import type { ReactNode } from "react"
import { Bell, Pencil, Trash2 } from "lucide-react"

import {
  Alert,
  Breadcrumb,
  Button,
  CellLink,
  Checkbox,
  CheckboxGroup,
  Columns,
  DataTable,
  DateField,
  DonutChart,
  Field,
  IconButton,
  Meter,
  Pagination,
  Panel,
  ProgressBar,
  RadioGroup,
  Row,
  SectionHead,
  SegmentedControl,
  Select,
  Slider,
  Stack,
  StatusBadge,
  Stepper,
  Switch,
  Tabs,
  Tag,
  TextLink,
  Timeline,
  AmountInput,
  type Column,
} from "kriedombu-ui"

/** 컴포넌트 한 칸 — 이름 · 실제 그림 · 자세히(컴포넌트 페이지).
 * 자세히는 Panel actions(제목 행 — 좁은 칸에서 제목 아래로 떨어짐)가 아니라 그림 아래 끝 정렬 행(결정 204 — Panel은 바꾸지 않음) */
function Tile({
  name,
  slug,
  children,
}: {
  name: string
  slug: string
  children: ReactNode
}) {
  return (
    <Panel title={name} headingLevel={3}>
      <Stack gap="item">
        {children}
        <Row justify="end">
          <TextLink href={`/parts/${slug}`}>자세히</TextLink>
        </Row>
      </Stack>
    </Panel>
  )
}

type Order = { id: string; no: string; company: string; state: "wait" | "ship" }
const ORDERS: Order[] = [
  { id: "o1", no: "OR-3006", company: "나란상사", state: "wait" },
  { id: "o2", no: "OR-3005", company: "한빛물류", state: "ship" },
  { id: "o3", no: "OR-3004", company: "다온상회", state: "ship" },
]
const COLUMNS: Column<Order>[] = [
  {
    id: "no",
    label: "주문 번호",
    cell: (o) => <CellLink href="/examples/detail-page">{o.no}</CellLink>,
    isRowHeader: true,
  },
  { id: "company", label: "거래처", cell: (o) => o.company },
  {
    id: "state",
    label: "상태",
    cell: (o) =>
      o.state === "wait" ? (
        <StatusBadge tone="warning">승인 대기</StatusBadge>
      ) : (
        <StatusBadge tone="success">출고 완료</StatusBadge>
      ),
  },
]

const BUTTONS = (
  <Columns count={3}>
    <Tile name="Button" slug="button">
      <Stack gap="item">
        <Row gap="tight" isWrap>
          <Button>저장</Button>
          <Button variant="secondary">임시 저장</Button>
          <Button variant="outline">미리 보기</Button>
          <Button variant="ghost">취소</Button>
          <Button variant="danger">삭제</Button>
        </Row>
        <Row gap="tight" isWrap>
          <Button isDisabled>비활성</Button>
          <Button isPending pendingLabel="저장 중">
            저장
          </Button>
        </Row>
      </Stack>
    </Tile>
    <Tile name="IconButton" slug="icon-button">
      <Row gap="tight">
        <IconButton label="수정" icon={<Pencil />} />
        <IconButton label="알림" icon={<Bell />} />
        <IconButton label="삭제" icon={<Trash2 />} tone="danger" />
      </Row>
    </Tile>
    <Tile name="SegmentedControl" slug="segmented-control">
      <SegmentedControl
        label="기간"
        name="period"
        options={[
          { value: "w", label: "1주" },
          { value: "m", label: "1개월" },
          { value: "q", label: "3개월" },
        ]}
        defaultValue="m"
      />
    </Tile>
  </Columns>
)

const INPUTS = (
  <Columns count={3}>
    <Tile name="Field" slug="field">
      <Stack gap="item">
        <Field label="상호" name="company" defaultValue="나란상사" />
        <Field
          label="사업자 번호"
          name="bizno"
          defaultValue="123-45"
          errorMessage="사업자 번호는 10자리입니다."
          isInvalid
        />
        <Field label="담당자" name="manager" defaultValue="김하나" isDisabled />
      </Stack>
    </Tile>
    <Tile name="Select · AmountInput" slug="select">
      <Stack gap="item">
        <Select
          label="거래처 등급"
          name="grade"
          options={[
            { value: "a", label: "우수" },
            { value: "b", label: "일반" },
            { value: "c", label: "신규" },
          ]}
          defaultValue="a"
        />
        <AmountInput label="공급 단가" name="price" unit="원" />
      </Stack>
    </Tile>
    <Tile name="DateField" slug="date-field">
      <DateField label="희망 납기" name="due" withCalendar />
    </Tile>
  </Columns>
)

const CHOICES = (
  <Columns count={3}>
    <Tile name="Checkbox" slug="checkbox">
      <Stack gap="item">
        <Checkbox name="agree">약관에 동의합니다</Checkbox>
        <CheckboxGroup
          label="받을 알림"
          name="notice"
          options={[
            { value: "mail", label: "메일" },
            { value: "sms", label: "문자" },
          ]}
          defaultValue={["mail"]}
        />
      </Stack>
    </Tile>
    <Tile name="RadioGroup" slug="radio-group">
      <RadioGroup
        label="결제 수단"
        name="pay"
        defaultValue="transfer"
        options={[
          { value: "transfer", label: "계좌 이체" },
          { value: "card", label: "법인 카드" },
          { value: "later", label: "월말 정산" },
        ]}
      />
    </Tile>
    <Tile name="Switch · Slider" slug="switch">
      <Stack gap="item">
        <Switch name="stock" defaultSelected>
          입고 알림 받기
        </Switch>
        <Slider label="만족도" name="score" defaultValue={60} />
      </Stack>
    </Tile>
  </Columns>
)

const FEEDBACK = (
  <Columns count={3}>
    <Stack gap="item">
      <SectionHead
        title="Alert"
        level={3}
        action={<TextLink href="/parts/alert">자세히</TextLink>}
      />
      <Alert tone="info" title="정기 점검이 있습니다" />
      <Alert tone="success" title="주문을 접수했습니다" />
      <Alert
        tone="warning"
        title="재고가 부족한 품목이 있습니다"
        description="수량을 줄이거나 삭제해 주세요."
      />
      <Alert tone="danger" title="결제를 마치지 못했습니다" />
    </Stack>
    <Tile name="StatusBadge · Tag" slug="status-badge">
      <Row gap="tight" isWrap>
        <StatusBadge tone="neutral">임시 저장</StatusBadge>
        <StatusBadge tone="info">검토 중</StatusBadge>
        <StatusBadge tone="success">배송 완료</StatusBadge>
        <StatusBadge tone="warning">승인 대기</StatusBadge>
        <StatusBadge tone="danger">반려</StatusBadge>
        <Tag>정기 주문</Tag>
      </Row>
    </Tile>
    <Tile name="ProgressBar · Meter" slug="progress">
      <Stack gap="item">
        <ProgressBar label="파일 업로드" value={40} />
        <Meter
          label="이번 달 주문 한도"
          value={70}
          maxValue={100}
          valueLabel="70만 / 100만원"
        />
      </Stack>
    </Tile>
  </Columns>
)

const DATA = (
  <Columns count={2}>
    <Tile name="DataTable" slug="data-table">
      <DataTable label="최근 주문" columns={COLUMNS} rows={ORDERS} />
    </Tile>
    <Tile name="DonutChart" slug="chart-area-donut">
      <DonutChart
        data={[
          { id: "card", label: "카드", value: 62 },
          { id: "transfer", label: "계좌 이체", value: 28 },
          { id: "later", label: "월말 정산", value: 10 },
        ]}
        legendLabel="결제 수단 몫"
        totalLabel="전체"
      />
    </Tile>
    <Tile name="Timeline" slug="timeline">
      <Timeline
        label="주문 이력"
        items={[
          {
            id: "t1",
            text: "주문 접수",
            at: { dateTime: "2026-12-14T09:10", text: "12월 14일 09:10" },
          },
          {
            id: "t2",
            text: "결제 확인",
            at: { dateTime: "2026-12-14T09:12", text: "12월 14일 09:12" },
          },
          {
            id: "t3",
            text: "출고",
            at: { dateTime: "2026-12-14T15:40", text: "12월 14일 15:40" },
          },
        ]}
      />
    </Tile>
  </Columns>
)

const NAVIGATION = (
  <Columns count={3}>
    <Tile name="Tabs" slug="tabs">
      <Tabs
        label="거래처 정보"
        items={[
          { id: "info", label: "기본 정보", content: "상호 · 대표 · 주소" },
          { id: "memo", label: "메모", content: "다음 주 단가 협의" },
        ]}
      />
    </Tile>
    <Tile name="Pagination" slug="pagination">
      <Pagination page={2} size={10} total={48} path="/showcase" />
    </Tile>
    <Tile name="Breadcrumb · Stepper" slug="breadcrumb">
      <Stack gap="item">
        <Breadcrumb
          items={[
            { label: "홈", href: "/" },
            { label: "주문", href: "/examples/list-page" },
            { label: "주문 상세" },
          ]}
        />
        <Stepper
          label="주문 단계"
          steps={[
            { id: "a", label: "장바구니", state: "done" },
            { id: "b", label: "주문서", state: "now" },
            { id: "c", label: "결제", state: "todo" },
          ]}
        />
      </Stack>
    </Tile>
  </Columns>
)

/** 컴포넌트 갤러리(결정 203 B) — 탭마다 실제 컴포넌트를 그린 칸 */
export function Gallery() {
  return (
    <Tabs
      label="컴포넌트 묶음"
      variant="underline"
      items={[
        { id: "buttons", label: "버튼", content: BUTTONS },
        { id: "inputs", label: "입력", content: INPUTS },
        { id: "choices", label: "선택", content: CHOICES },
        { id: "feedback", label: "피드백", content: FEEDBACK },
        { id: "data", label: "데이터", content: DATA },
        { id: "nav", label: "탐색", content: NAVIGATION },
      ]}
    />
  )
}
