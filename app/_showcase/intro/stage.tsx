"use client"

// 컴포넌트 무대 — 한 번에 한 묶음만 크게 놓는다(변형 · 크기 · 상태를 줄로). 모두 패키지 컴포넌트 그대로이고 누르면 실제로 동작한다.
// 나머지는 묶음마다 컴포넌트 목록으로 잇는다. 보기 설정은 첫 화면의 판과 같은 값(PlayScope)
import type { ReactNode } from "react"
import {
  Bold,
  Ellipsis,
  Italic,
  Pencil,
  Plus,
  Share2,
  Trash2,
  Underline,
} from "lucide-react"

import {
  Alert,
  Button,
  ButtonGroup,
  ButtonLink,
  Checkbox,
  ChoiceCard,
  ComboBox,
  ConfirmDialog,
  DateField,
  EmptyState,
  Field,
  FormDialog,
  IconButton,
  Menu,
  Meter,
  ProgressBar,
  RadioGroup,
  Row,
  SegmentedControl,
  Select,
  Skeleton,
  SkeletonGroup,
  Stack,
  StatusBadge,
  Switch,
  Tabs,
  Tag,
  TextArea,
  TextLink,
  ToggleButton,
  Tooltip,
  notify,
} from "kriedombu-ui"

import DataTablePreview from "../pv/card/data-table"
import { PlayControls, PlayScope } from "./play"

/** 줄 — 왼쪽 이름(무엇을 견주는가) · 오른쪽 실물 */
function Line({
  name,
  docs,
  children,
}: {
  name: string
  /** [컴포넌트 이름, 주소] */
  docs?: readonly (readonly [string, string])[]
  children: ReactNode
}) {
  return (
    <div className="in-line">
      <div className="in-line-h">
        <span className="in-line-n">{name}</span>
        {docs?.map(([label, slug]) => (
          <TextLink key={slug} href={`/components/${slug}`} variant="sub">
            {label}
          </TextLink>
        ))}
      </div>
      <div className="in-line-b">{children}</div>
    </div>
  )
}

const TEAM = [
  { value: "design", label: "디자인팀" },
  { value: "dev", label: "개발팀" },
  { value: "ops", label: "운영팀" },
]
const PEOPLE = [
  { value: "kim", label: "김하늘", help: "디자인팀" },
  { value: "lee", label: "이준서", help: "개발팀" },
  { value: "park", label: "박서연", help: "운영팀" },
]

const Buttons = (
  <>
    <Line name="변형" docs={[["Button", "button"]]}>
      <Row gap="item">
        <Button>저장</Button>
        <Button variant="secondary">임시 저장</Button>
        <Button variant="outline">취소</Button>
        <Button variant="ghost">더 보기</Button>
        <Button variant="danger">삭제</Button>
        <Button variant="text">건너뛰기</Button>
      </Row>
    </Line>
    <Line name="크기">
      <Row gap="item" align="center">
        <Button variant="outline">md</Button>
        <Button variant="outline" size="sm">
          sm
        </Button>
        <Button variant="outline" size="xs">
          xs
        </Button>
      </Row>
    </Line>
    <Line name="상태">
      <Row gap="item">
        <Button startIcon={<Plus />}>새 문서</Button>
        <Button isDisabled>보낼 수 없음</Button>
        <Button isPending pendingLabel="처리 중">
          저장
        </Button>
        <Button variant="outline" tone="danger">
          초기화
        </Button>
      </Row>
    </Line>
    <Line
      name="아이콘 · 토글 · 묶음"
      docs={[
        ["IconButton", "icon-button"],
        ["ToggleButton", "toggle-button"],
        ["ButtonGroup", "button-group"],
      ]}
    >
      <Row gap="card" align="center">
        <Row gap="tight">
          <IconButton label="문서 수정" icon={<Pencil />} />
          <IconButton label="문서 공유" icon={<Share2 />} />
          <IconButton label="문서 삭제" icon={<Trash2 />} tone="danger" />
        </Row>
        <Row gap="tight">
          <ToggleButton isIconOnly label="굵게" defaultSelected>
            <Bold />
          </ToggleButton>
          <ToggleButton isIconOnly label="기울임">
            <Italic />
          </ToggleButton>
          <ToggleButton isIconOnly label="밑줄">
            <Underline />
          </ToggleButton>
        </Row>
        <ButtonGroup>
          <Button variant="outline">취소</Button>
          <Button>저장</Button>
        </ButtonGroup>
      </Row>
    </Line>
  </>
)

const Inputs = (
  <>
    <Line name="상태" docs={[["Field", "field"]]}>
      <div className="in-cols">
        <Field
          label="프로젝트 이름"
          isRequired
          defaultValue="2027 상반기 계획"
          description="팀원 모두에게 보이는 이름입니다."
        />
        <Field
          label="담당자 이메일"
          type="email"
          defaultValue="planning@"
          errorMessage="이메일 형식이 아닙니다."
        />
        <Field label="프로젝트 코드" defaultValue="PRJ-2027-01" isReadOnly />
        <Field label="결재선" defaultValue="기획팀 → 운영팀" isDisabled />
      </div>
    </Line>
    <Line
      name="고르는 입력"
      docs={[
        ["Select", "select"],
        ["ComboBox", "combo-box"],
        ["DateField", "date-field"],
      ]}
    >
      <div className="in-cols">
        <Select label="담당 팀" options={TEAM} placeholder="팀을 선택하세요" />
        <ComboBox label="담당자" options={PEOPLE} defaultValue="lee" />
        <DateField label="마감일" withCalendar defaultValue="2026-12-24" />
      </div>
    </Line>
    <Line name="긴 글" docs={[["TextArea", "text-area"]]}>
      <div className="in-cols">
        <TextArea
          label="메모"
          defaultValue="1월 첫 주에 킥오프 회의를 엽니다."
          description="팀원에게만 보입니다."
        />
      </div>
    </Line>
  </>
)

const Choices = (
  <>
    <Line
      name="여럿 · 하나"
      docs={[
        ["Checkbox", "checkbox"],
        ["RadioGroup", "radio-group"],
      ]}
    >
      <Row gap="section" align="start">
        <Stack gap="tight">
          <Checkbox isIndeterminate>알림 모두 받기</Checkbox>
          <Checkbox defaultSelected>새 댓글</Checkbox>
          <Checkbox>주간 요약</Checkbox>
          <Checkbox isDisabled>보안 알림(끌 수 없음)</Checkbox>
        </Stack>
        <RadioGroup
          label="보고서 받는 주기"
          defaultValue="weekly"
          options={[
            { value: "daily", label: "매일" },
            { value: "weekly", label: "매주 월요일" },
            { value: "monthly", label: "매월 1일" },
          ]}
        />
      </Row>
    </Line>
    <Line
      name="켜고 끄기 · 보기 전환"
      docs={[
        ["Switch", "switch"],
        ["SegmentedControl", "segmented-control"],
      ]}
    >
      <Row gap="section" align="start">
        <Stack gap="item">
          <Switch defaultSelected description="새 댓글과 언급을 바로 알립니다">
            이메일 알림
          </Switch>
          <Switch defaultSelected isDisabled>
            보안 알림
          </Switch>
        </Stack>
        <SegmentedControl
          label="보기"
          defaultValue="board"
          options={[
            { value: "list", label: "목록" },
            { value: "board", label: "보드" },
            { value: "calendar", label: "일정" },
          ]}
        />
      </Row>
    </Line>
    <Line name="설명이 붙은 선택" docs={[["ChoiceCard", "choice-card"]]}>
      <div className="in-cols">
        <ChoiceCard
          label="공개 범위"
          columns={1}
          defaultValue="team"
          options={[
            {
              value: "team",
              title: "팀만",
              description: "프로젝트 팀원만 볼 수 있습니다",
            },
            {
              value: "all",
              title: "전체 공개",
              description: "회사 안 누구나 볼 수 있습니다",
            },
          ]}
        />
      </div>
    </Line>
  </>
)

const Overlays = (
  <>
    <Line
      name="묻는 창 · 받는 창(눌러서 엽니다)"
      docs={[
        ["ConfirmDialog", "confirm-dialog"],
        ["FormDialog", "form-dialog"],
      ]}
    >
      <Row gap="item">
        <ConfirmDialog
          trigger={<Button variant="danger">문서 삭제</Button>}
          title="문서를 삭제하시겠습니까?"
          notes={["삭제한 문서는 되돌릴 수 없습니다."]}
          action="삭제"
          tone="danger"
          onConfirm={() => {
            notify.success("문서를 삭제했습니다")
          }}
        />
        <FormDialog
          trigger={<Button variant="outline">이름 변경</Button>}
          title="폴더 이름 변경"
          onSubmit={(e) => e.preventDefault()}
        >
          <Field
            label="폴더 이름"
            name="folder"
            defaultValue="2026 연간 보고서"
            isRequired
          />
        </FormDialog>
      </Row>
    </Line>
    <Line
      name="메뉴 · 툴팁"
      docs={[
        ["Menu", "menu"],
        ["Tooltip", "tooltip"],
      ]}
    >
      <Row gap="item" align="center">
        <Menu
          trigger={
            <IconButton label="문서 메뉴" icon={<Ellipsis />} variant="ghost" />
          }
          label="문서 메뉴"
          sections={[
            {
              id: "edit",
              items: [
                { id: "rename", label: "이름 변경" },
                { id: "copy", label: "복제" },
              ],
            },
            {
              id: "danger",
              items: [{ id: "delete", label: "삭제", tone: "danger" }],
            },
          ]}
        />
        <Tooltip content="이번 달에 남은 저장 공간은 2GB입니다.">
          <Button variant="outline">저장 공간</Button>
        </Tooltip>
      </Row>
    </Line>
    <Line name="토스트" docs={[["Toast", "toast"]]}>
      <Row gap="item">
        <Button
          variant="outline"
          onPress={() =>
            notify.success("보고서를 저장했습니다", {
              description: "팀원 4명에게 공유했습니다.",
            })
          }
        >
          저장 알림 띄우기
        </Button>
        <Button
          variant="outline"
          onPress={() => notify.info("새 댓글이 2개 있습니다")}
        >
          정보 알림 띄우기
        </Button>
      </Row>
    </Line>
  </>
)

const Tables = (
  <Line
    name="정렬 · 행 메뉴"
    docs={[
      ["DataTable", "data-table"],
      ["StatusBadge", "status-badge"],
    ]}
  >
    <DataTablePreview />
  </Line>
)

const Feedback = (
  <>
    <Line
      name="알림 줄"
      docs={[
        ["Alert", "alert"],
        ["StatusBadge", "status-badge"],
      ]}
    >
      <div className="in-cols">
        <Stack gap="tight">
          <Alert tone="success" title="보고서를 팀에 공유했습니다" />
          <Alert tone="warning" title="저장 공간이 10% 남았습니다" />
          <Alert tone="danger" title="파일을 올리지 못했습니다" />
        </Stack>
        <Stack gap="item">
          <Row gap="item">
            <StatusBadge>작성 중</StatusBadge>
            <StatusBadge tone="info">검토 중</StatusBadge>
            <StatusBadge tone="success">완료</StatusBadge>
            <StatusBadge tone="warning">기한 임박</StatusBadge>
            <StatusBadge tone="danger">반려</StatusBadge>
          </Row>
          <Row gap="item">
            <Tag>디자인</Tag>
            <Tag>2026 상반기</Tag>
            <Tag>공유됨</Tag>
          </Row>
        </Stack>
      </div>
    </Line>
    <Line
      name="진행"
      docs={[
        ["Meter", "meter"],
        ["ProgressBar", "progress"],
        ["Skeleton", "skeleton"],
      ]}
    >
      <div className="in-cols">
        <Stack gap="item">
          <Meter label="저장 공간" value={42} valueLabel="4.2GB / 10GB" />
          <Meter
            label="이번 달 내보내기"
            value={98}
            valueLabel="98 / 100회"
            tone="danger"
          />
        </Stack>
        <Stack gap="item">
          <ProgressBar label="파일 올리기" value={64} valueText="64%" />
          <SkeletonGroup label="팀원 목록을 불러오는 중">
            <Row gap="item" isWrap={false}>
              <Skeleton shape="circle" width="40px" />
              <Skeleton lines={2} width="240px" />
            </Row>
          </SkeletonGroup>
        </Stack>
      </div>
    </Line>
    <Line name="빈 상태" docs={[["EmptyState", "empty-state"]]}>
      <EmptyState
        title="아직 만든 프로젝트가 없습니다"
        description="프로젝트를 만들어 팀과 문서를 함께 정리하십시오."
        actions={<Button>프로젝트 만들기</Button>}
      />
    </Line>
  </>
)

const KINDS: readonly { id: string; label: string; body: ReactNode }[] = [
  { id: "button", label: "버튼", body: Buttons },
  { id: "input", label: "입력", body: Inputs },
  { id: "choice", label: "선택", body: Choices },
  { id: "overlay", label: "다이얼로그와 메뉴", body: Overlays },
  { id: "table", label: "표", body: Tables },
  { id: "feedback", label: "알림과 상태", body: Feedback },
]

export function Stage({
  groups,
}: {
  /** 컴포넌트 목록의 기능 묶음 — [이름, 개수] */
  groups: readonly (readonly [string, number])[]
}) {
  return (
    <div className="in-stage">
      <PlayControls idPrefix="stage" />
      <PlayScope>
        <div className="in-stage-b">
          <Tabs
            label="컴포넌트 묶음"
            defaultSelectedKey="button"
            items={KINDS.map((k) => ({
              id: k.id,
              label: k.label,
              content: <div className="in-lines">{k.body}</div>,
            }))}
          />
        </div>
      </PlayScope>
      <div className="in-stage-f">
        <p className="in-note">
          {groups.map(([name, n]) => `${name} ${n}`).join(" · ")}
        </p>
        <ButtonLink href="/components" variant="outline">
          컴포넌트 모두 보기
        </ButtonLink>
      </div>
    </div>
  )
}
