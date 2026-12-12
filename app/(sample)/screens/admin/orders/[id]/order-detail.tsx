"use client"

// 상세r의 본문 — 승인(한 시도 한 키 · 처리 중 다시 눌러도 안 나감 · 성공은 토스트 + 새로고침 C-030 · 거절과 먼저 바뀜은 얼럿 role=alert 한 번)
// 배송 메모는 53 EditableSection(한 번에 한 섹션 · 실패는 섹션 안 얼럿 · 성공 + 경고는 섹션 안 warning) · 파일은 파일r FileValue
import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import {
  ActivityPanel,
  Alert,
  AsidePanel,
  ButtonLink,
  DetailPage,
  DetailList,
  EditableSection,
  EditableSections,
  EmptyValue,
  Field,
  FileValue,
  List,
  ListRow,
  Panel,
  SetCrumb,
  SummaryPanel,
  Tabs,
  TextArea,
  dateText,
  dateTimeText,
  formatBytes,
  notify,
  type StatusTone,
} from "kriedombu-ui"
import { useAttemptKey } from "kriedombu-ui/app"

import { won } from "@/lib/screens/copy"
import { screenCopy } from "@/lib/screens/screen-copy"
import type {
  Order,
  OrderDetail,
  OrderStatus,
  ScreenState,
} from "@/lib/screens/types"

import { post, toSave } from "../../../../_sample/client-api"
import { isRetryable } from "@/lib/screens/result"

const c = screenCopy.order
// 거래명세서 — 데모 글 파일을 data URI로 내려준다(HTTP 목 API는 뺐다 — 결정 97)
const statementHref = (id: string) =>
  `data:text/plain;charset=utf-8,${encodeURIComponent(`거래명세서 ${id}\n데모 파일입니다.\n`)}`
const s = screenCopy.orders.status
const TONE: Record<OrderStatus, StatusTone> = {
  paid: "info",
  waiting: "warning",
  ready: "info",
  shipped: "success",
  canceled: "neutral",
}
type Notice = { tone: "danger" | "warning"; title: string; text?: string }

export function OrderDetailView({
  order: o,
  back,
  state,
  layout,
}: {
  order: OrderDetail
  back: string
  state: ScreenState | null
  layout: "two" | "tabs"
}) {
  const router = useRouter()
  const attempt = useAttemptKey()
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<Notice | null>(
    o.outcome?.kind === "reject"
      ? {
          tone: "danger",
          title: o.outcome.problem.title,
          text: o.outcome.problem.detail,
        }
      : o.outcome?.kind === "warn"
        ? {
            tone: "warning",
            title: o.outcome.warning.title,
            text: o.outcome.warning.detail,
          }
        : null
  )
  const running = useRef(false)
  const approve = async () => {
    if (running.current) return
    running.current = true
    setBusy(true)
    setNotice(null)
    const body = {}
    const r = await post<
      Order & { warning?: { title: string; detail?: string } }
    >(
      `/admin/orders/${o.id}/approve`,
      body,
      attempt.keyFor(`${o.id}:${o.version}`),
      state
    )
    attempt.settle(r.ok || !isRetryable(r))
    running.current = false
    setBusy(false)
    if (r.ok) {
      notify.success(c.approved)
      if (r.data.warning)
        setNotice({
          tone: "warning",
          title: r.data.warning.title,
          text: r.data.warning.detail,
        })
      router.refresh()
      return
    }
    setNotice({
      tone: "danger",
      title: r.problem.title,
      text: r.problem.detail,
    })
  }

  const info = (
    <Panel title={c.info} data-testid="info">
      <DetailList
        items={[
          { label: c.account, value: o.account },
          { label: c.manager, value: o.manager },
          { label: c.date, value: dateText(o.date) },
          { label: c.amount, value: won(o.amount) },
        ]}
      />
    </Panel>
  )
  const lines = (
    <Panel title={c.lines} data-testid="lines">
      <List label={c.lines} variant="card">
        {o.lines.map((l, i) => (
          <ListRow
            key={i}
            title={l.name}
            description={c.qty(l.qty)}
            meta={won(l.qty * l.price)}
            isMetaStrong
          />
        ))}
      </List>
    </Panel>
  )
  const memo = (
    <EditableSections>
      <EditableSection
        id="memo"
        data-testid="sec-memo"
        title={c.memo}
        doneMessage={c.saved}
        onSaved={() => router.refresh()}
        view={
          <DetailList
            items={[
              { label: c.phone, value: o.phone || <EmptyValue /> },
              { label: c.memoLabel, value: o.memo || <EmptyValue /> },
            ]}
          />
        }
        form={({ errors, isPending }) => (
          <>
            <Field
              label={c.phone}
              name="phone"
              type="tel"
              width="half"
              defaultValue={o.phone}
              isPending={isPending}
              errorMessage={errors.phone}
            />
            <TextArea
              label={c.memoLabel}
              name="memo"
              defaultValue={o.memo}
              isPending={isPending}
              errorMessage={errors.memo}
            />
          </>
        )}
        onSubmit={async (v, { key }) =>
          toSave(
            await post(
              `/admin/orders/${o.id}/memo`,
              { memo: v.memo ?? "", phone: v.phone ?? "" },
              key,
              state
            )
          )
        }
      />
    </EditableSections>
  )
  const file = (
    <Panel title={c.file} data-testid="file">
      <FileValue
        name={o.file?.name}
        size={o.file ? formatBytes(o.file.size) : undefined}
        isLocked={!o.canEdit && Boolean(o.file)}
        actions={
          o.file && o.canEdit ? (
            <ButtonLink
              href={statementHref(o.id)}
              download={o.file.name}
              size="sm"
              variant="outline"
              aria-label={c.downloadLabel(o.file.name)}
            >
              {c.download}
            </ButtonLink>
          ) : undefined
        }
      />
    </Panel>
  )
  const aside = (
    <AsidePanel aria-label={`${c.summary} · ${c.activity}`}>
      <SummaryPanel title={c.summary} data-testid="summary">
        <DetailList
          items={[
            { label: c.status, value: s[o.status] },
            { label: c.amount, value: won(o.amount) },
          ]}
        />
      </SummaryPanel>
      <ActivityPanel
        title={c.activity}
        emptyText={c.noActivity}
        items={o.activity.map((a) => ({
          who: a.who,
          what: a.what,
          when: dateTimeText(a.at),
        }))}
      />
    </AsidePanel>
  )
  const sections = (
    <>
      {info}
      {lines}
      {memo}
      {file}
    </>
  )
  // 상세 템플릿 DetailPage full(D10 ④) — 헤더(제목 · 배지 · 보조 줄) · 액션(인쇄 보조 + 승인 주) · 얼럿 · 본문 + 사이드 영역 320
  return (
    <>
      {/* 상위 이동은 상단 바 현재 위치 하나(결정 147) — 「주문 목록」 칸이 온 목록의 조건을 복원한다(listBack이 거른 주소) */}
      <SetCrumb label={o.id} parentHref={back} />
      <DetailPage
        width="full"
        header={{
          title: o.id,
          badge: { tone: TONE[o.status], label: s[o.status] },
          meta: `${dateText(o.date)} · ${o.account}`,
        }}
        secondaryActions={[{ print: true, label: c.print }]}
        primaryAction={
          o.canEdit && o.status === "waiting"
            ? {
                label: c.approve,
                onPress: approve,
                isPending: busy,
                "data-testid": "approve",
              }
            : undefined
        }
        notice={
          notice && (
            <Alert
              tone={notice.tone}
              live={notice.tone === "danger" ? "alert" : "status"}
              title={notice.title}
              description={notice.text}
            />
          )
        }
        aside={layout === "tabs" ? undefined : aside}
      >
        {layout === "tabs" ? (
          <Tabs
            label={c.layoutTabs}
            items={[
              {
                id: "info",
                label: c.tabs.info,
                content: (
                  <div className="flex min-w-0 flex-col gap-(--kui-sec)">
                    {sections}
                  </div>
                ),
              },
              { id: "activity", label: c.tabs.activity, content: aside },
            ]}
          />
        ) : (
          sections
        )}
      </DetailPage>
    </>
  )
}
