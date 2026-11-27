"use client"

// 3A 본문 — 표 1fr + 패널 400(왼쪽 1px border · 바탕 surface), 전체 높이 틀 안에서 표와 패널이 따로 스크롤하고 패널 아래 [취소][저장]은 움직이지 않는다
// 지금 줄은 39 currentId(aria-current · sel · 왼쪽 2px). 넓은 폭에서 줄을 바꾸면 초점은 목록에 남고 패널 제목을 role=status로 한 번 읽는다
// 바뀐 값이 있는 채 다른 줄 · 메뉴 · 뒤로는 61. 저장 뒤 머무름(05 60·70-29). 부모 800 아래는 상세가 화면 전체 — 뒤로 가면 그 줄에 초점
import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import {
  CellLink,
  Alert,
  Button,
  ButtonGroup,
  DataTable,
  DetailList,
  EmptyState,
  Field,
  PageHead,
  Select,
  StatusBadge,
  TextArea,
  TextLink,
  notify,
  useLeaveGuard,
  useSave,
  type Column,
  type StatusTone,
} from "kriedombu-ui"

import { screenCopy } from "@/lib/screens/screen-copy"
import type {
  Application,
  ApplicationPage,
  ScreenState,
} from "@/lib/screens/types"

import { AutoSubmit } from "../../../_sample/auto-submit"
import { post, toSave } from "../../../_sample/client-api"

const c = screenCopy.applications
/** 떠날 때 안내(61)가 보는 칸 — 처음 값과 다르면 바뀜(31 선택 칸 포함) */
const APP_FIELDS = ["status", "people", "memo"]
const PATH = "/screens/admin/applications"
const TONE: Record<Application["status"], StatusTone> = {
  new: "info",
  review: "warning",
  done: "success",
}

function Detail({
  item,
  canEdit,
  state,
  forced,
  onDone,
}: {
  item: Application
  canEdit: boolean
  state: ScreenState | null
  forced: boolean
  onDone: () => void
}) {
  const form = useRef<HTMLFormElement>(null)
  const guard = useLeaveGuard({ formRef: form, fields: APP_FIELDS })
  const [status, setStatus] = useState<string | null>(item.status)
  const save = useSave<Record<string, string>>({
    failed: c.failed,
    send: async (body, key) =>
      toSave(
        await post(
          `/admin/applications/${item.id}`,
          { ...body, version: item.version },
          key,
          state
        )
      ),
    onReject: (p) => p.code === "INVALID",
  })
  return (
    <form
      ref={form}
      method="dialog"
      noValidate
      aria-labelledby="app-title"
      data-testid="app-form"
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(e) => {
        e.preventDefault()
        save.run(
          form.current,
          (errs) => {
            const f = new FormData(form.current!)
            const people = String(f.get("people") ?? "").trim()
            if (!/^\d{1,4}$/.test(people)) errs.people = c.errors.people
            return {
              status: status ?? item.status,
              people,
              memo: String(f.get("memo") ?? ""),
            }
          },
          () => {
            guard.clear()
            notify.success(c.saved)
            onDone()
          }
        )
      }}
    >
      {forced && <AutoSubmit selector='[data-testid="app-form"]' />}
      <div
        tabIndex={0}
        role="region"
        aria-labelledby="app-title"
        className="flex min-h-0 flex-1 flex-col gap-(--kui-k) overflow-auto p-(--kui-card-p) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--focus)"
      >
        <h2
          id="app-title"
          className="m-0 text-(length:--kui-s) leading-(--kui-s-lh) font-semibold [overflow-wrap:anywhere]"
        >
          {item.title}
        </h2>
        {save.result && (
          <Alert
            tone={save.result.tone}
            live={save.result.tone === "danger" ? "alert" : "status"}
            title={save.result.title}
            description={save.result.text}
          />
        )}
        <DetailList
          items={[
            { label: c.applicant, value: item.applicant },
            { label: c.date, value: item.dateText },
          ]}
        />
        <Select
          label={c.statusLabel}
          name="status"
          options={(Object.keys(c.status) as Application["status"][]).map(
            (k) => ({ value: k, label: c.status[k] })
          )}
          value={status}
          onChange={setStatus}
          isReadOnly={!canEdit}
          isPending={save.isPending}
        />
        <Field
          label={c.people}
          name="people"
          inputMode="numeric"
          defaultValue={item.people}
          isReadOnly={!canEdit}
          isPending={save.isPending}
          errorMessage={save.errors.people}
        />
        <TextArea
          label={c.memo}
          name="memo"
          defaultValue={item.memo}
          isReadOnly={!canEdit}
          isPending={save.isPending}
        />
      </div>
      {canEdit && (
        <div className="border-t border-(--border) p-(--kui-card-p)">
          <ButtonGroup align="end" isPending={save.isPending}>
            <Button
              variant="outline"
              onPress={() => {
                form.current?.reset()
                setStatus(item.status)
                guard.clear()
              }}
            >
              {c.cancel}
            </Button>
            <Button
              type="submit"
              isPending={save.isPending}
              data-testid="app-save"
            >
              {c.save}
            </Button>
          </ButtonGroup>
        </div>
      )}
    </form>
  )
}

export function ApplicationsView({
  data,
  currentId,
  state,
}: {
  data: ApplicationPage
  currentId: string | null
  state: ScreenState | null
}) {
  const router = useRouter()
  const box = useRef<HTMLDivElement>(null)
  const [narrow, setNarrow] = useState(false)
  const [said, setSaid] = useState("")
  const last = useRef<string | null>(currentId)
  const current = data.items.find((a) => a.id === currentId) ?? null
  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setNarrow(el.clientWidth < 800))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  useEffect(() => {
    const prev = last.current
    last.current = currentId
    // 좁은 폭에서 뒤로 — 목록의 그 줄에 초점
    if (!currentId && prev)
      document.querySelector<HTMLElement>(`[data-row-link="${prev}"]`)?.focus()
  }, [currentId])
  // 넓은 폭에서 줄을 바꿈 — 초점은 목록에 남고 패널 제목을 role=status로 한 번(70 3A). 바뀐 때 그리는 중에 정한다
  const [shown, setShown] = useState(currentId)
  if (shown !== currentId) {
    setShown(currentId)
    const it = currentId ? data.items.find((x) => x.id === currentId) : null
    if (it && !narrow) setSaid(c.selected(it.title))
  }

  const columns: Column<Application>[] = [
    {
      id: "title",
      label: c.columns.title,
      isRowHeader: true,
      cell: (a) => (
        // 39 CellLink replace — 넓은 폭의 줄 바꿈은 같은 화면 안 조건(05 60·70-29), 좁은 폭은 상세가 화면 전체라 기록을 더함
        <CellLink
          href={`${PATH}?id=${a.id}`}
          replace={!narrow}
          data-row-link={a.id}
        >
          {a.title}
        </CellLink>
      ),
    },
    { id: "applicant", label: c.columns.applicant, cell: (a) => a.applicant },
    {
      id: "date",
      label: c.columns.date,
      isNowrap: true,
      cell: (a) => a.dateText,
    },
    {
      id: "status",
      label: c.columns.status,
      fit: (Object.keys(TONE) as Application["status"][]).map((s) => (
        <StatusBadge key={s} tone={TONE[s]}>
          {c.status[s]}
        </StatusBadge>
      )),
      cell: (a) => (
        <StatusBadge tone={TONE[a.status]}>{c.status[a.status]}</StatusBadge>
      ),
    },
  ]
  const empty = data.items.length === 0
  return (
    <div ref={box} className="@container flex min-w-0 flex-1 flex-col">
      <div
        className={`grid min-w-0 grid-rows-[auto_minmax(0,1fr)] @min-[800px]:h-[calc(var(--kui-screen-h)-var(--kui-top-h)-var(--kui-header-h))] ${empty ? "" : "@min-[800px]:grid-cols-[minmax(0,1fr)_400px]"}`}
      >
        <div
          className={`col-span-full min-w-0 px-(--kui-gut) py-(--kui-sec) ${current ? "@max-[800px]:hidden" : ""}`}
        >
          <PageHead title={c.title} meta={c.count(data.items.length)} />
        </div>
        <p role="status" className="sr-only">
          {said}
        </p>
        <div
          tabIndex={empty ? undefined : 0}
          role="region"
          aria-label={c.tableLabel}
          className={`min-h-0 min-w-0 overflow-auto px-(--kui-gut) pb-(--kui-gut) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--focus) ${current ? "@max-[800px]:hidden" : ""}`}
        >
          {data.outcome?.kind === "warn" && !current && (
            <Alert
              tone="warning"
              title={data.outcome.warning.title}
              description={data.outcome.warning.detail}
            />
          )}
          <DataTable
            variant="flush"
            label={c.tableLabel}
            columns={columns}
            rows={data.items}
            currentId={currentId ?? undefined}
            narrow="scroll"
            empty={<EmptyState title={c.noItems} />}
          />
        </div>
        {!empty && (
          <section
            aria-label={c.title}
            data-testid="panel"
            className={`flex min-h-0 min-w-0 flex-col border-(--border) bg-(--surface) @min-[800px]:border-s ${current ? "" : "@max-[800px]:hidden"}`}
          >
            {current ? (
              <>
                {narrow && (
                  <div className="px-(--kui-card-p) pt-(--kui-card-p)">
                    <TextLink href={PATH} variant="sub" isStandalone>
                      {c.back}
                    </TextLink>
                  </div>
                )}
                <Detail
                  key={`${current.id}-${current.version}`}
                  item={current}
                  canEdit={data.canEdit}
                  state={state}
                  forced={
                    Boolean(data.outcome) && current.id === data.items[0]?.id
                  }
                  onDone={() => router.refresh()}
                />
              </>
            ) : (
              <div className="p-(--kui-card-p)">
                <EmptyState
                  variant="line"
                  title={c.panelEmpty}
                  description={c.panelEmptyText}
                />
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  )
}
