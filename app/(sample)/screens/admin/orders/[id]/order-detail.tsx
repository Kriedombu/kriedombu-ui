"use client"

// 상세r의 본문 — 승인(한 시도 한 키 · 처리 중 다시 눌러도 안 나감 · 성공은 토스트 + 새로 받기 C-030 · 거절과 먼저 바뀜은 알림 role=alert 한 번)
// 배송 메모는 53 EditableSection(한 번에 한 구역 · 실패는 구역 안 알림 · 성공 + 경고는 구역 안 warning) · 파일은 파일r FileValue
import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import {
  ActivityPanel,
  Alert,
  AsidePanel,
  Button,
  ButtonGroup,
  ButtonLink,
  DetailList,
  EditableSection,
  EditableSections,
  EmptyValue,
  Field,
  FileValue,
  List,
  ListRow,
  PageHead,
  Panel,
  PrintButton,
  SetCrumb,
  Split,
  StatusBadge,
  SummaryPanel,
  Tabs,
  TextArea,
  formatBytes,
  notify,
  useAttemptKey,
  type StatusTone,
} from "kriedombu-ui"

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
// 거래명세서 — 견본 글 파일을 data URI로 내려준다(HTTP 목 API는 뺐다 — 결정 97)
const statementHref = (id: string) =>
  `data:text/plain;charset=utf-8,${encodeURIComponent(`거래명세서 ${id}\n견본 파일입니다.\n`)}`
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
    const body = { version: o.version }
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
          { label: c.date, value: o.dateText },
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
              { memo: v.memo ?? "", phone: v.phone ?? "", version: o.version },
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
          when: a.atText,
        }))}
      />
    </AsidePanel>
  )
  const main = (
    <div className="flex min-w-0 flex-col gap-(--kui-sec)">
      {info}
      {lines}
      {memo}
      {file}
    </div>
  )
  return (
    <>
      <SetCrumb label={o.id} />
      <PageHead
        back={{ href: back, label: c.back }}
        title={o.id}
        badge={<StatusBadge tone={TONE[o.status]}>{s[o.status]}</StatusBadge>}
        meta={`${o.dateText} · ${o.account}`}
        actions={
          <ButtonGroup>
            <PrintButton label={c.print} />
            {o.canEdit && o.status === "waiting" && (
              <Button isPending={busy} onPress={approve} data-testid="approve">
                {c.approve}
              </Button>
            )}
          </ButtonGroup>
        }
      />
      {notice && (
        <Alert
          tone={notice.tone}
          live={notice.tone === "danger" ? "alert" : "status"}
          title={notice.title}
          description={notice.text}
        />
      )}
      {layout === "tabs" ? (
        <Tabs
          label={c.layoutTabs}
          items={[
            { id: "info", label: c.tabs.info, content: main },
            { id: "activity", label: c.tabs.activity, content: aside },
          ]}
        />
      ) : (
        <Split layout="aside" asideWidth={320}>
          {main}
          {aside}
        </Split>
      )}
    </>
  )
}
