"use client"

// 등록r 폼 — form(이름표) → 83(뒤로 · 제목 · 설명 · 오른쪽 [취소][저장]) → 116 오류 요약 → 65 거절 알림 → 두 열(본문 구역 판 + 옆칸 판매 설정)
// 저장: 검사 → 오류면 요약에 초점(항목을 누르면 그 칸) · 처리 중 취소 잠김 · 저장 폭 그대로 · 한 시도 한 키(useSave) ·
// 성공은 토스트(링크) 뒤 옮김(replace) · 떠날 때 안내(61). 사진은 92 PhotoManager — 업로드 · 삭제 · 순서 바꾸기가 그 자리에서 저장된다
import { useEffect, useRef, useState } from "react"
import {
  Alert,
  AmountInput,
  Button,
  ButtonGroup,
  ButtonLink,
  ErrorSummary,
  Field,
  FormSection,
  PageHead,
  Panel,
  PhotoManager,
  RadioGroup,
  Select,
  Split,
  TextArea,
  notify,
  useLeaveGuard,
  useSave,
  type ManagedImage,
  type PhotoResult,
} from "kriedombu-ui"

import { screenCopy } from "@/lib/screens/screen-copy"
import { isRetryable } from "@/lib/screens/result"
import type { PhotoSet, ProductDraft, ScreenState } from "@/lib/screens/types"

import { getDraft, post, toSave } from "../../../../_sample/client-api"

const c = screenCopy.create
const FIELDS = [
  "name",
  "code",
  "category",
  "description",
  "price",
  "stock",
] as const
const LABEL: Record<string, string> = {
  name: c.name,
  code: c.code,
  category: c.category,
  description: c.description2,
  price: c.price,
  stock: c.stock,
}
const toImages = (s: PhotoSet): ManagedImage[] =>
  s.photos.map((p) => ({ key: p.id, src: p.src }))

function Photos({
  draft,
  state,
}: {
  draft: ProductDraft
  state: ScreenState | null
}) {
  const [set, setSet] = useState<PhotoSet>(draft)
  const keyOf = () => `${crypto.randomUUID()}`
  const done = (r: Awaited<ReturnType<typeof post<PhotoSet>>>): PhotoResult => {
    if (r.ok) {
      setSet(r.data)
      return { ok: true, images: toImages(r.data), cover: r.data.cover }
    }
    const p = { title: r.problem.title, detail: r.problem.detail }
    if (r.status === 409 && r.problem.code === "CHANGED")
      return { ok: false, conflict: p }
    if (isRetryable(r)) return { ok: false, unsure: p }
    return { ok: false, problem: p, canRetry: false }
  }
  return (
    <PhotoManager
      label={c.photos}
      title={c.photos}
      headingLevel={2}
      images={toImages(set)}
      cover={set.cover}
      limit={10}
      onUpload={async (file, { replace }) =>
        done(
          await post<PhotoSet>(
            "/admin/photos",
            { name: file.name, replace },
            keyOf(),
            state
          )
        )
      }
      onArrange={async (ch) => {
        let cur = set
        // 빠진 사진은 삭제 — 한 장씩(판을 이어 받는다)
        for (const k of ch.base.filter((x) => !ch.keys.includes(x))) {
          const r = await post<PhotoSet>(
            `/admin/photos/${k}/delete`,
            { version: cur.version },
            keyOf(),
            state
          )
          if (!r.ok) return done(r)
          cur = r.data
        }
        const same =
          cur.photos.map((p) => p.id).join() === ch.keys.join() &&
          cur.cover === ch.cover
        if (same) {
          setSet(cur)
          return { ok: true, images: toImages(cur), cover: cur.cover }
        }
        return done(
          await post<PhotoSet>(
            "/admin/photos/arrange",
            { order: ch.keys, cover: ch.cover, version: cur.version },
            keyOf(),
            state
          )
        )
      }}
      onReload={async () => {
        const r = await getDraft<PhotoSet>()
        if (r.ok) setSet(r.data)
      }}
    />
  )
}

export function CreateForm({
  draft,
  state,
  layout,
}: {
  draft: ProductDraft
  state: ScreenState | null
  layout: "one" | "two"
}) {
  const form = useRef<HTMLFormElement>(null)
  const summary = useRef<HTMLDivElement>(null)
  const guard = useLeaveGuard({ formRef: form, fields: FIELDS })
  const [first, setFirst] = useState(draft.outcome)
  const save = useSave<Record<string, string>>({
    focus: "summary",
    failed: c.failed,
    send: async (body, key) =>
      toSave(await post("/admin/products", body, key, state)),
    onReject: (p) => p.code === "INVALID",
  })
  const errorCount = Object.keys(save.errors).length
  useEffect(() => {
    if (errorCount) summary.current?.focus()
  }, [errorCount, save.errors])

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFirst(undefined)
    save.run(
      form.current,
      (errs) => {
        const f = new FormData(form.current!)
        const v = Object.fromEntries(
          FIELDS.map((k) => [k, String(f.get(k) ?? "").trim()])
        )
        if (!v.name) errs.name = c.errors.name
        if (!/^KD-\d{5}$/.test(v.code)) errs.code = c.errors.code
        if (!(Number(v.price.replaceAll(",", "")) > 0))
          errs.price = c.errors.price
        return { ...v, price: v.price.replaceAll(",", "") }
      },
      () => {
        notify.success(c.created, {
          link: { href: "/screens/products", label: c.view },
        })
        // 61 done — 더해 둔 기록 칸을 걷은 뒤 옮긴다
        guard.done("/screens/admin", "replace")
      }
    )
  }

  const notice =
    first?.kind === "reject"
      ? {
          tone: "danger" as const,
          title: first.problem.title,
          text: first.problem.detail,
        }
      : first?.kind === "warn"
        ? {
            tone: "warning" as const,
            title: first.warning.title,
            text: first.warning.detail,
          }
        : save.result
  const buttons = (
    <ButtonGroup isPending={save.isPending}>
      <ButtonLink variant="outline" href="/screens/admin">
        {c.cancel}
      </ButtonLink>
      <Button type="submit" isPending={save.isPending} data-testid="save">
        {c.save}
      </Button>
    </ButtonGroup>
  )
  const items = FIELDS.filter((k) => save.errors[k]).map((k) => ({
    key: k,
    label: LABEL[k],
    message: save.errors[k],
    href: `#create-${k}`,
  }))
  const basic = (
    <Panel title={c.basic} headingLevel={2} data-testid="basic">
      <FormSection>
        <Field
          id="create-name"
          label={c.name}
          name="name"
          width="half"
          isRequired
          isPending={save.isPending}
          errorMessage={save.errors.name}
        />
        <Field
          id="create-code"
          label={c.code}
          name="code"
          width="quarter"
          description={c.codeHelp}
          isRequired
          isPending={save.isPending}
          errorMessage={save.errors.code}
        />
        <Select
          id="create-category"
          label={c.category}
          name="category"
          options={c.categories}
          defaultValue="box"
          width="quarter"
          isPending={save.isPending}
        />
        <TextArea
          id="create-description"
          label={c.description2}
          name="description"
          isPending={save.isPending}
        />
      </FormSection>
    </Panel>
  )
  const sale = (
    <Panel title={c.sale} headingLevel={2} data-testid="sale">
      <AmountInput
        id="create-price"
        label={c.price}
        name="price"
        unit="원"
        width="quarter"
        isRequired
        isPending={save.isPending}
        errorMessage={save.errors.price}
      />
      <RadioGroup
        id="create-stock"
        label={c.stock}
        name="stock"
        options={c.stockOptions}
        defaultValue="in"
        isPending={save.isPending}
      />
    </Panel>
  )
  return (
    <form
      ref={form}
      method="dialog"
      noValidate
      aria-label={c.title}
      onSubmit={submit}
      className={`flex min-w-0 flex-col gap-(--kui-sec) ${layout === "one" ? "max-w-[560px]" : ""}`}
    >
      <PageHead
        back={{ href: "/screens/admin", label: c.back }}
        title={c.title}
        description={c.description}
        actions={layout === "two" ? buttons : undefined}
      />
      {items.length > 0 && (
        <ErrorSummary
          ref={summary}
          title={c.summaryTitle(items.length)}
          items={items}
          onGo={(k) => {
            const el = form.current?.elements.namedItem(k)
            if (el instanceof HTMLElement) el.focus()
          }}
        />
      )}
      {notice && (
        <Alert
          tone={notice.tone}
          live={notice.tone === "danger" ? "alert" : "status"}
          title={notice.title}
          description={notice.text}
        />
      )}
      {layout === "two" ? (
        <Split layout="aside" asideWidth={320}>
          <div className="flex min-w-0 flex-col gap-(--kui-sec)">
            {basic}
            <Photos draft={draft} state={state} />
          </div>
          {sale}
        </Split>
      ) : (
        <>
          {basic}
          <Photos draft={draft} state={state} />
          {sale}
          {buttons}
        </>
      )}
    </form>
  )
}
