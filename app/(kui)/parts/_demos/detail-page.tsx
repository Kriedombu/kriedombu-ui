"use client"

import { useRef, useState } from "react"
import { Copy, MailPlus, UserCog, UserX } from "lucide-react"
import {
  Alert,
  Button,
  ConfirmDialog,
  DetailPage,
  Panel,
  Skeleton,
  SummaryPanel,
  TotalsList,
  type MenuAction,
} from "kriedombu-ui"

import { Section } from "./_section"
import { InfoPanel, Rows } from "./_page-fill"

function Summary() {
  return (
    <Panel title="요약" headingLevel={2} data-testid="dp-summary">
      <p>상태 · 금액 · 활동</p>
    </Panel>
  )
}

/** 사이드 영역 sticky가 보이게 사이드 영역보다 긴 본문 — 패널 여덟 */
function LongMain() {
  return Array.from({ length: 8 }, (_, i) => (
    <InfoPanel key={i} title={`기록 ${i + 1}`} />
  ))
}

/** sticky 사이드 영역 — 결제 금액 패널 + 주요 액션 */
function Pay({ testid }: { testid: string }) {
  return (
    <SummaryPanel
      title="결제 금액"
      data-testid={testid}
      footer={<Button fullWidth>주문하기</Button>}
    >
      <TotalsList
        items={[
          { label: "상품 금액", value: "120,000원" },
          { label: "배송비", value: "3,000원" },
        ]}
        total={{ label: "합계", value: "123,000원" }}
      />
    </SummaryPanel>
  )
}

const LONG_EMAIL =
  "kim.damdang.operations-team-lead.seoul-head-office@example-company.co.kr"
const ROLES = ["최고 관리자", "관리자", "보기 전용"]
const STATUSES = ["대기", "진행", "완료"]

/** 관리자 상세 형태(보조 넷 + 주 · 아이콘 행)와 항목 상세 형태(보조만 · 아이콘 없음). 누른 액션은 dp-log에 적는다 */
function ActionRows() {
  const [log, setLog] = useState("")
  const [role, setRole] = useState("관리자")
  const [status, setStatus] = useState("진행")
  const [busy, setBusy] = useState(false)
  const [ask, setAsk] = useState<"deactivate" | "delete" | null>(null)
  const opener = useRef<HTMLElement | null>(null)
  const roleMenu: MenuAction = {
    label: "역할 변경",
    icon: UserCog,
    menu: [
      {
        id: "role",
        selectionMode: "single",
        items: ROLES.map((r) => ({ id: r, label: r, isSelected: r === role })),
      },
    ],
    onAction: (id) => {
      setRole(id)
      setLog(`역할 ${id}`)
    },
  }
  const statusMenu: MenuAction = {
    label: "상태 변경",
    isPending: busy,
    "data-testid": "dp-status-menu",
    menu: [
      {
        id: "status",
        selectionMode: "single",
        items: STATUSES.map((x) => ({
          id: x,
          label: x,
          isSelected: x === status,
        })),
      },
    ],
    onAction: (id) => {
      setBusy(true)
      setTimeout(() => {
        setBusy(false)
        setStatus(id)
        setLog(`상태 ${id}`)
      }, 600)
    },
  }
  const open = (kind: "deactivate" | "delete", from: HTMLElement | null) => {
    opener.current = from
    setAsk(kind)
  }
  return (
    <>
      <Section
        id="more"
        title="액션 넘침 — 보조 넷 + 주(아이콘 행) · 부모 480 아래는 「더보기」 하나"
        note="관리자 상세 형태 — 이름 붙은 메뉴(테두리 + 글 + 꺾쇠) · 넓은 너비는 보조 둘까지 버튼이고 나머지는 「더보기」(위험은 맨 아래 섹션) · 아이콘은 글 앞 · 행 전체에 · 배지 아이콘 · 긴 이메일 meta는 영역 안에서 끊음"
      >
        <DetailPage
          data-testid="dp-more"
          header={{
            "data-testid": "dp-more-head",
            title: "김담당",
            badge: { tone: "info", label: "초대 대기", icon: MailPlus },
            meta: `${LONG_EMAIL} · #A-1001`,
          }}
          secondaryActions={[
            roleMenu,
            {
              label: "초대 링크 복사",
              icon: Copy,
              onPress: () => setLog("복사"),
            },
            { print: true },
            {
              label: "비활성화",
              icon: UserX,
              tone: "danger",
              onPress: (from) => open("deactivate", from),
            },
          ]}
          primaryAction={{
            label: "초대 다시 보내기",
            icon: MailPlus,
            onPress: () => setLog("다시 보냄"),
            "data-testid": "dp-resend",
          }}
        >
          <Panel title="기본 정보" headingLevel={2}>
            <p data-testid="dp-log">{log || "아직 누른 액션이 없습니다"}</p>
          </Panel>
        </DetailPage>
      </Section>
      <Section
        id="blocked"
        title="주요 액션 비활성 · 이유(disabledReason) — 권한 없음"
        note="이유가 있으면 버튼은 흐린 채 포커스를 받아 이유와 함께 읽히고, 이유는 액션 바 아래 보이는 글 · 이유가 없으면 네이티브 비활성"
      >
        <DetailPage
          data-testid="dp-blocked"
          header={{ title: "주문 OR-3006" }}
          secondaryActions={[
            {
              label: "복사",
              icon: Copy,
              onPress: () => setLog("복사"),
            },
          ]}
          primaryAction={{
            label: "승인",
            icon: MailPlus,
            isDisabled: true,
            disabledReason: "승인 권한이 없습니다. 관리자에게 요청하십시오.",
            onPress: () => setLog("승인"),
            "data-testid": "dp-blocked-approve",
          }}
        >
          <Panel title="기본 정보" headingLevel={2}>
            <p data-testid="dp-blocked-log">
              {log || "아직 누른 액션이 없습니다"}
            </p>
          </Panel>
        </DetailPage>
        <DetailPage
          data-testid="dp-blocked-plain"
          header={{ title: "주문 OR-3007" }}
          primaryAction={{
            label: "승인",
            isDisabled: true,
            onPress: () => setLog("승인"),
            "data-testid": "dp-blocked-plain-approve",
          }}
        >
          <Panel title="기본 정보" headingLevel={2}>
            <p>이유 없는 비활성</p>
          </Panel>
        </DetailPage>
      </Section>
      <Section
        id="menu"
        title="보조만 — 상태 변경 메뉴 + 삭제(위험 글)"
        note="항목 상세 형태 — 아이콘 없는 행 · 위험은 테두리 + 위험 글 · 메뉴 버튼 처리 중 · 삭제는 확인 다이얼로그(닫히면 연 버튼로 포커스)"
      >
        <DetailPage
          data-testid="dp-status"
          header={{
            title: "견적 요청서",
            badge: { tone: "info", label: status },
            meta: "#Q-2041 · 2026.12.07 등록",
          }}
          secondaryActions={[
            statusMenu,
            {
              label: "삭제",
              tone: "danger",
              onPress: (from) => open("delete", from),
              "data-testid": "dp-delete",
            },
          ]}
        >
          <InfoPanel title="요청 내용" />
        </DetailPage>
      </Section>
      <Section
        id="one-secondary"
        title="보조 하나 — 좁아도 「더보기」로 접지 않음"
        note="항목 하나짜리 메뉴는 누름만 하나 늘린다(Carbon · PatternFly 오버플로 메뉴) — 부모 480 아래에서도 버튼 그대로. 나눈 칸에 글이 안 들어가면 한 열로 쌓음(ButtonGroup) · 보조만 하나면 줄을 채움"
      >
        <DetailPage
          data-testid="dp-one-menu"
          header={{ title: "견적 요청서 Q-2042" }}
          secondaryActions={[
            {
              label: "상태 변경",
              menu: [
                {
                  id: "status",
                  selectionMode: "single",
                  items: STATUSES.map((x) => ({
                    id: x,
                    label: x,
                    isSelected: x === "대기",
                  })),
                },
              ],
              onAction: (id) => setLog(`상태 ${id}`),
            },
          ]}
          primaryAction={{ label: "승인", onPress: () => setLog("승인") }}
        >
          <InfoPanel title="요청 내용" />
        </DetailPage>
        <DetailPage
          data-testid="dp-one-long"
          header={{ title: "견적 요청서 Q-2043" }}
          secondaryActions={[
            {
              label: "거래처에 보낼 견적서 다시 만들기",
              onPress: () => setLog("다시 만들기"),
            },
          ]}
          primaryAction={{ label: "승인", onPress: () => setLog("승인") }}
        >
          <InfoPanel title="요청 내용" />
        </DetailPage>
        <DetailPage
          data-testid="dp-one-only"
          header={{ title: "공지 N-0107" }}
          secondaryActions={[
            { label: "데모 안내", onPress: () => setLog("데모 안내") },
          ]}
        >
          <InfoPanel title="공지 내용" />
        </DetailPage>
      </Section>
      <ConfirmDialog
        isOpen={ask !== null}
        onOpenChange={(o) => !o && setAsk(null)}
        returnFocus={opener}
        tone="danger"
        title={
          ask === "delete"
            ? "「견적 요청서」를 삭제할까요?"
            : "「김담당」을 비활성화할까요?"
        }
        action={ask === "delete" ? "삭제" : "비활성화"}
        onConfirm={() => setLog(ask === "delete" ? "삭제" : "비활성화")}
      >
        되돌릴 수 없습니다.
      </ConfirmDialog>
    </>
  )
}

export default function DetailPageDemo() {
  const [busy, setBusy] = useState(false)
  return (
    <>
      <Section
        id="aside-320"
        title="본문 + 사이드 영역 320(기본) — 부모 800부터 두 열"
        note="한 객체면 상세 템플릿(Fiori Object Page) — 헤더(상위 링크 · 제목 · 상태 · 보조 줄) · 보조 [인쇄] + 주 [승인]. 상위 링크는 제목 위 자기 줄 — 브레드크럼이 있는 셸(AdminFrame)에서는 전달하지 않음"
      >
        <DetailPage
          data-testid="dp-320"
          header={{
            title: "OR-1124-01",
            parentLink: {
              href: "/parts/detail-page?from=list",
              label: "주문 목록",
            },
            badge: { tone: "warning", label: "승인 대기" },
            meta: "2026-11-24 · 온누리상사",
          }}
          secondaryActions={[{ print: true, label: "인쇄" }]}
          primaryAction={{
            label: "승인",
            onPress: () => {
              setBusy(true)
              setTimeout(() => setBusy(false), 600)
            },
            isPending: busy,
            "data-testid": "dp-approve",
          }}
          notice={
            <Alert tone="warning" title="재고가 모자란 줄이 하나 있습니다" />
          }
          aside={<Summary />}
        >
          <InfoPanel testid="dp-info" />
          <Panel title="주문 줄" headingLevel={2}>
            <Rows />
          </Panel>
        </DetailPage>
      </Section>
      <Section id="aside-256" title="사이드 영역 256">
        <DetailPage
          data-testid="dp-256"
          header={{ title: "거래처 상세" }}
          asideWidth={256}
          aside={<Summary />}
        >
          <InfoPanel title="거래처 정보" />
        </DetailPage>
      </Section>
      <Section
        id="half"
        title="반반(half) — 부모 760부터 · 사이드 영역 최대 448(상품 상세)"
      >
        <DetailPage
          data-testid="dp-half"
          header={{ title: "이중골 박스", isHidden: true }}
          asideWidth="half"
          aside={<InfoPanel title="구매" testid="dp-buy" />}
        >
          <Panel title="사진" headingLevel={2}>
            <p>사진 슬라이드 영역</p>
          </Panel>
        </DetailPage>
      </Section>
      <Section
        id="aside-head"
        title="사이드 영역 헤더(headerAt aside) — 제목은 사이드 영역 맨 위(사진 옆) · 한 열이면 사진 → 제목 → 구매 영역"
        note="같은 header 데이터를 사이드 영역 맨 위 PageHead로 — 사이드 영역 헤더면 헤더 액션을 받지 않음(구매 버튼은 사이드 영역 내용)"
      >
        <DetailPage
          data-testid="dp-aside-head"
          headerAt="aside"
          header={{
            "data-testid": "dp-ah-header",
            title: "스테인리스 작업대 1200",
            description: "1200 × 600 × 800 mm · 스테인리스 304",
          }}
          asideWidth="half"
          aside={<InfoPanel title="구매" testid="dp-ah-buy" />}
        >
          <Panel title="사진" headingLevel={2} data-testid="dp-ah-photo">
            <p>사진 슬라이드 영역</p>
          </Panel>
        </DetailPage>
      </Section>
      <Section
        id="band"
        title="밴드 헤더(header.band) — 상위 링크 · 제목 · 상태 · 설명 · 번호 · 액션을 화면 너비 밴드에"
        note="밴드 위아래는 템플릿 값 --sec · 밴드 안 헤더는 본문과 같은 페이지 너비 · 같은 왼쪽 선. 아래 본문 · 사이드 영역은 그대로"
      >
        <DetailPage
          data-testid="dp-band"
          header={{
            title: "겨울 담요 세트",
            band: true,
            parentLink: {
              href: "/parts/detail-page?at=list",
              label: "상품 목록",
            },
            badge: { tone: "success", label: "판매 중" },
            description: "극세사 담요 두 장과 베개 덮개 한 쌍",
            meta: "상품 번호 A-1024 · 2026-12-07 등록",
          }}
          secondaryActions={[{ print: true }]}
          primaryAction={{ label: "견적 요청", onPress: () => {} }}
          aside={<Summary />}
        >
          <InfoPanel title="상품 정보" testid="dp-band-info" />
        </DetailPage>
      </Section>
      <Section
        id="band-loading"
        title="밴드 헤더 · 불러오는 중 — 제목은 숨은 h1, 밴드 영역과 상위 링크는 그대로"
      >
        <DetailPage
          data-testid="dp-band-loading"
          header={{
            title: "상품 상세",
            isHidden: true,
            band: true,
            parentLink: {
              href: "/parts/detail-page?at=list",
              label: "상품 목록",
            },
          }}
          loading={{ label: "상품 정보를 불러오는 중" }}
          aside={<Skeleton shape="box" />}
        >
          <Skeleton lines={4} />
        </DetailPage>
      </Section>
      <Section
        id="sticky"
        title="사이드 영역 sticky(asideSticky) — 두 열에서 헤더 아래 --sec에 붙음 · 한 열은 본문 아래"
        note="sticky가 되는 것은 사이드 영역 전체(템플릿이 정함 — 패널에 sticky를 걸지 않음). 위 = 헤더 + --sec(compact 24 · regular 32 · roomy 40). 사이드 영역이 (화면 − 헤더 − 틈)보다 길면 sticky가 되지 않음 · 하단 고정 바는 화면 높이에서 빠짐"
      >
        <DetailPage
          data-testid="dp-sticky"
          header={{
            title: "OR-1125-12",
            meta: "본문 패널 여덟 · 사이드 영역 결제 금액",
          }}
          asideSticky
          aside={<Pay testid="dp-sticky-pay" />}
        >
          <LongMain />
        </DetailPage>
      </Section>
      <Section
        id="sticky-half"
        title="반반(half) 구매 영역도 sticky — 부모 760부터(이 데모는 페이지 너비 800 · 부모 768)"
        note="반반은 부모 760부터 두 열이라 같은 너비의 320 사이드 영역(부모 800부터)보다 먼저 sticky가 됨"
      >
        <div style={{ width: "min(800px, 100%)" }}>
          <DetailPage
            data-testid="dp-sticky-half"
            header={{ title: "이중골 박스", isHidden: true }}
            asideWidth="half"
            asideSticky
            aside={<Pay testid="dp-sticky-half-pay" />}
          >
            <LongMain />
          </DetailPage>
        </div>
      </Section>
      <Section
        id="sticky-tall"
        title="사이드 영역이 화면보다 김 — sticky가 되지 않음"
      >
        <DetailPage
          data-testid="dp-sticky-tall"
          header={{ title: "품목 40줄", isHidden: true }}
          asideSticky
          aside={
            <Panel title="품목" headingLevel={2} data-testid="dp-tall-list">
              <ol style={{ margin: 0 }}>
                {Array.from({ length: 40 }, (_, i) => (
                  <li key={i}>품목 {i + 1}</li>
                ))}
              </ol>
            </Panel>
          }
        >
          <LongMain />
        </DetailPage>
      </Section>
      <Section
        id="sticky-main"
        title="본문 영역 sticky(mainSticky) — 사진 영역이 헤더 아래 --sec에 붙음 · 영역마다 따로 측정"
        note="사이드 영역 sticky(asideSticky)와 같은 위 틈 · 같은 기준. 둘 다 켜면 짧은 영역은 sticky가 되고 긴 영역(이 데모는 구매 영역 — 패널 여덟)은 풀림 · 한 열은 sticky가 되지 않음"
      >
        <DetailPage
          data-testid="dp-sticky-main"
          header={{ title: "이중골 박스", isHidden: true }}
          asideWidth="half"
          mainSticky
          asideSticky
          aside={<LongMain />}
        >
          <Panel title="사진" headingLevel={2} data-testid="dp-sm-photo">
            <p>사진 슬라이드 영역</p>
          </Panel>
        </DetailPage>
      </Section>
      <Section id="one" title="사이드 영역 없음 — 한 열">
        <DetailPage data-testid="dp-one" header={{ title: "공지 상세" }}>
          <InfoPanel title="공지" />
        </DetailPage>
      </Section>
      <ActionRows />
    </>
  )
}
