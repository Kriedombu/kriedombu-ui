"use client"

// 1B · 2A 틀의 본문 — 문서 칸 바탕 surface-secondary · 패널 surface. 막대는 94(글쇠 · 끌기 · 대신하는 단추 셋)
// 폭은 앱이 기억한다(쿠키 kui-ratio — 새로고침해도 첫 그림부터 그 폭). 댓글 · 점수는 한 시도 한 키 · 거절은 글 쓰는 줄 위 알림 · 적던 글은 61
// 막대 위쪽 가운데의 대신하는 단추 셋(94)이 두 칸의 제목을 가리지 않게 넓은 꼴에서 칸 위에 그만큼 띄운다
// 2A: 부모 768 아래에서 위아래로 이어지고 이동 단추 셋(문서 · 대화 · 점수)이 아래에 붙는다 — 누르면 그 구역 제목으로 초점과 스크롤
import { useRef } from "react"
import { useRouter } from "next/navigation"
import {
  Alert,
  Button,
  Field,
  List,
  ListRow,
  PrevNext,
  SplitPane,
  TextArea,
  TextLink,
  Truncate,
  notify,
  useLeaveGuard,
  useSave,
} from "kriedombu-ui"

import { screenCopy } from "@/lib/screens/screen-copy"
import type { Review, ScreenState } from "@/lib/screens/types"

import { AutoSubmit } from "../../../../_sample/auto-submit"
import { post, toSave } from "../../../../_sample/client-api"

const c = screenCopy.review
/** 떠날 때 안내(61)가 보는 칸 — 처음 값과 다르면 바뀜 */
const WRITE_FIELDS = ["text"]
const SCORE_FIELDS = ["value", "note"]
const H2 = "m-0 text-(length:--kui-s) leading-(--kui-s-lh) font-semibold"

function Write({
  id,
  state,
  forced,
}: {
  id: string
  state: ScreenState | null
  forced: boolean
}) {
  const router = useRouter()
  const form = useRef<HTMLFormElement>(null)
  const guard = useLeaveGuard({ formRef: form, fields: WRITE_FIELDS })
  const save = useSave<{ text: string }>({
    failed: c.failed,
    send: async (body, key) =>
      toSave(await post(`/admin/reviews/${id}/comments`, body, key, state)),
    onReject: (p) => p.code === "INVALID",
  })
  return (
    <form
      ref={form}
      method="dialog"
      noValidate
      data-testid="write"
      aria-label={c.writeLabel}
      className="flex flex-col gap-(--kui-k) border-t border-(--border) p-(--kui-card-p)"
      onSubmit={(e) => {
        e.preventDefault()
        save.run(
          form.current,
          (errs) => {
            const text = String(
              new FormData(form.current!).get("text") ?? ""
            ).trim()
            if (!text) errs.text = c.errors.text
            return { text }
          },
          () => {
            form.current?.reset()
            guard.clear()
            notify.success(c.sent)
            router.refresh()
          }
        )
      }}
    >
      {forced && <AutoSubmit selector='[data-testid="write"]' />}
      {save.result && (
        <Alert
          tone={save.result.tone}
          live={save.result.tone === "danger" ? "alert" : "status"}
          title={save.result.title}
          description={save.result.text}
        />
      )}
      <div className="flex min-w-0 items-start gap-(--kui-k)">
        <div className="min-w-0 flex-1">
          <Field
            aria-label={c.writeLabel}
            name="text"
            defaultValue={forced ? c.sample : undefined}
            isPending={save.isPending}
            errorMessage={save.errors.text}
          />
        </div>
        <Button type="submit" isPending={save.isPending} data-testid="send">
          {c.send}
        </Button>
      </div>
    </form>
  )
}

function Score({
  review,
  state,
}: {
  review: Review
  state: ScreenState | null
}) {
  const router = useRouter()
  const form = useRef<HTMLFormElement>(null)
  const guard = useLeaveGuard({ formRef: form, fields: SCORE_FIELDS })
  const save = useSave<{ value: number; note: string }>({
    failed: c.failed,
    send: async (body, key) =>
      toSave(
        await post(
          `/admin/reviews/${review.id}/score`,
          { ...body, version: review.version },
          key,
          state
        )
      ),
    onReject: (p) => p.code === "INVALID",
  })
  return (
    <section
      aria-labelledby="sec-score"
      className="flex flex-col gap-(--kui-k) border-t border-(--border) p-(--kui-card-p)"
    >
      <h2 id="sec-score" className={H2}>
        {c.score}
      </h2>
      <form
        ref={form}
        method="dialog"
        noValidate
        data-testid="score"
        aria-labelledby="sec-score"
        className="flex flex-col gap-(--kui-k)"
        onSubmit={(e) => {
          e.preventDefault()
          save.run(
            form.current,
            (errs) => {
              const f = new FormData(form.current!)
              const value = Number(f.get("value"))
              if (!(Number.isInteger(value) && value >= 1 && value <= 5))
                errs.value = c.errors.score
              return { value, note: String(f.get("note") ?? "") }
            },
            () => {
              guard.clear()
              notify.success(c.scoreSaved)
              router.refresh()
            }
          )
        }}
      >
        {save.result && (
          <Alert
            tone={save.result.tone}
            live={save.result.tone === "danger" ? "alert" : "status"}
            title={save.result.title}
            description={save.result.text}
          />
        )}
        <Field
          label={c.scoreLabel}
          name="value"
          inputMode="numeric"
          width="short"
          defaultValue={
            review.score.value === null ? "" : String(review.score.value)
          }
          isPending={save.isPending}
          errorMessage={save.errors.value}
        />
        {/* 한 줄 평은 여러 줄 칸 · 폭은 짧은 값(224) — W2 판정 8 */}
        <TextArea
          label={c.scoreNote}
          name="note"
          rows={3}
          width="short"
          defaultValue={review.score.note}
          isPending={save.isPending}
        />
        <div>
          <Button
            type="submit"
            variant="outline"
            isPending={save.isPending}
            data-testid="score-save"
          >
            {c.scoreSave}
          </Button>
        </div>
      </form>
    </section>
  )
}

export function ReviewFrame({
  review,
  state,
  phone,
  ratio,
}: {
  review: Review
  state: ScreenState | null
  phone: boolean
  /** 앱이 기억한 폭(쿠키) — 서버가 읽어 첫 그림부터 그 폭 */
  ratio: number
}) {
  const n = Number(review.id)
  const forced = Boolean(review.outcome)
  return (
    // 전체 높이 틀은 넓은 꼴(부모 768부터)에만 — 좁은 꼴(2A)은 화면 하나가 스크롤한다
    <div className="@container flex min-w-0 flex-col">
      <div
        data-testid="frame"
        className={`flex min-w-0 flex-col ${phone ? "mx-auto w-full max-w-[480px]" : "@min-[768px]:h-[calc(var(--kui-screen-h)-var(--kui-top-h)-var(--kui-header-h))]"}`}
      >
        <div className="flex min-w-0 items-center gap-(--kui-k) border-b border-(--border) px-(--kui-gut) py-(--kui-k)">
          <TextLink
            href="/screens/admin/applications"
            variant="sub"
            isStandalone
          >
            {c.back}
          </TextLink>
          <h1 className="m-0 min-w-0 flex-1 text-(length:--kui-s) leading-(--kui-s-lh) font-semibold">
            <Truncate>{review.title}</Truncate>
          </h1>
          <PrevNext
            total={3}
            value={n}
            prevHref={review.prev?.href ?? null}
            nextHref={review.next?.href ?? null}
          />
        </div>
        {/* 2A의 고정 이동 단추만큼 아래를 띄운다(넓은 꼴은 0) — 마지막 칸도 단추 위로 올라온다 */}
        <div className="min-h-0 flex-1 pb-(--kui-float-h)">
          <SplitPane
            label={c.splitLabel}
            defaultRatio={ratio}
            onRatioChange={(r) => {
              document.cookie = `kui-ratio=${r.toFixed(3)}; path=/; max-age=31536000; samesite=lax`
            }}
            sections={[
              { id: "sec-doc", label: c.doc },
              { id: "sec-talk", label: c.talk },
              { id: "sec-score", label: c.score },
            ]}
          >
            <article
              aria-labelledby="sec-doc"
              className="flex min-h-full flex-col gap-(--kui-sec) bg-(--surface-secondary) p-(--kui-gut) @min-[768px]:pt-[calc(var(--kui-c-h-sm)+var(--kui-gut))]"
            >
              <h2 id="sec-doc" className={H2}>
                {c.doc}
              </h2>
              {review.doc.map((d, i) => (
                <section key={i} className="flex flex-col gap-(--kui-k)">
                  <h3 className="m-0 text-(length:--kui-b) leading-(--kui-b-lh) font-semibold">
                    {d.heading}
                  </h3>
                  <p className="m-0 [overflow-wrap:anywhere]">{d.body}</p>
                </section>
              ))}
            </article>
            <div className="flex min-h-full flex-col bg-(--surface) @min-[768px]:h-full">
              <section
                aria-labelledby="sec-talk"
                className="flex min-h-0 flex-1 flex-col"
              >
                <h2
                  id="sec-talk"
                  className={`${H2} px-(--kui-card-p) pt-(--kui-card-p) @min-[768px]:pt-[calc(var(--kui-c-h-sm)+var(--kui-gut))]`}
                >
                  {c.talk}
                </h2>
                <div
                  tabIndex={0}
                  role="region"
                  aria-label={c.talkList}
                  className="min-h-0 flex-1 px-(--kui-card-p) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--focus) @min-[768px]:overflow-auto"
                >
                  <List label={c.talk} variant="flush" empty={c.noComments}>
                    {review.comments.map((m) => (
                      <ListRow
                        key={m.id}
                        title={m.who}
                        description={m.text}
                        meta={m.atText}
                      />
                    ))}
                  </List>
                </div>
                <Write id={review.id} state={state} forced={forced} />
              </section>
              <Score review={review} state={state} />
            </div>
          </SplitPane>
        </div>
      </div>
    </div>
  )
}
