// 4A 안내 한 장 — 오류 · 없음 · 권한(68 page의 큰 숫자) · 완료(68 page의 위 작은 글 overline). 셸 밖 전체 높이 틀(명세 70 4A · 판정 1B 2A 3A 4A 5A)
// ?kind=404 · 403 · 500 · done · terms · privacy. 단추는 많아야 둘 — 보조 왼쪽 · 주 오른쪽(68r · 규칙 12). 들어오면 제목에 초점(05 60·70-34)
// 상태: 빈 · 로딩 · 거절 · 많음은 이 틀의 것이 아니라 67 · 71 · 65(UC-4A-06) — 기본 꼴로 채운다(05 60·70-22 · 23)
import type { Metadata } from "next"
import {
  Alert,
  BackButton,
  ButtonLink,
  EmptyState,
  ErrorState,
  Skeleton,
} from "kriedombu-ui"

import { KO60 } from "@/lib/screens/copy"
import { screenCopy } from "@/lib/screens/screen-copy"

import { ErrorFill, LoadingFill } from "../../../_sample/fills"
import { FocusTitle } from "../../../_sample/focus-title"
import { one, readState, type SearchParams } from "../../../_sample/states"

const c = screenCopy.notice
type Kind = "404" | "403" | "500" | "done" | "terms" | "privacy"
const KINDS: Kind[] = ["404", "403", "500", "done", "terms", "privacy"]

export const metadata: Metadata = { title: "안내" }

export default async function NoticePage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const sp = await searchParams
  const state = readState(sp)
  const asked = one(sp.kind) as Kind | undefined
  let kind: Kind = asked && KINDS.includes(asked) ? asked : "404"
  if (state === "error") kind = "500"
  if (state === "forbidden") kind = "403"
  if (state === "success" || state === "warn") kind = "done"
  const long = state === "long"

  if (state === "loading")
    return (
      <ErrorState variant="page" title={c.doneTitle} description={c.doneText}>
        <LoadingFill>
          <Skeleton width="60%" />
          <Skeleton lines={2} />
        </LoadingFill>
      </ErrorState>
    )
  if (state === "empty")
    return (
      <ErrorState variant="page" title={c.doneTitle}>
        <FocusTitle />
        <EmptyState title={screenCopy.report.empty} variant="line" />
      </ErrorState>
    )
  if (state === "guest")
    return (
      <ErrorState
        variant="page"
        title={screenCopy.login.title}
        description={c.kinds["403"].text}
        actions={<ButtonLink href="/screens/login">{c.login}</ButtonLink>}
      >
        <FocusTitle />
      </ErrorState>
    )

  const rejectAlert =
    state === "reject" ? (
      <Alert
        tone="danger"
        live="alert"
        title={screenCopy.checkout.reject.title}
        description={screenCopy.checkout.reject.detail}
      />
    ) : null

  if (kind === "done" || kind === "terms" || kind === "privacy") {
    const done = kind === "done"
    return (
      <ErrorState
        variant="page"
        overline={done ? c.doneNo : undefined}
        title={
          long
            ? KO60
            : done
              ? c.doneTitle
              : kind === "terms"
                ? c.terms
                : c.privacy
        }
        description={done ? c.doneText : c.policyText}
        actions={
          <>
            <BackButton
              variant="outline"
              label={c.back}
              fallbackHref="/screens/products"
            />
            <ButtonLink href="/screens/products">{c.home}</ButtonLink>
          </>
        }
      >
        <FocusTitle />
        {state === "warn" && (
          <Alert
            tone="warning"
            title={screenCopy.checkout.warn.title}
            description={screenCopy.checkout.warn.detail}
          />
        )}
        {rejectAlert}
      </ErrorState>
    )
  }
  const k = c.kinds[kind]
  return (
    <>
      <FocusTitle />
      {rejectAlert && (
        <div className="px-(--kui-gut) pt-(--kui-sec)">{rejectAlert}</div>
      )}
      {kind === "500" ? (
        <ErrorFill
          variant="page"
          level={1}
          code={500}
          title={long ? KO60 : k.title}
          description={k.text}
          secondary={
            <ButtonLink variant="outline" href="/screens/products">
              {c.home}
            </ButtonLink>
          }
        />
      ) : (
        <ErrorState
          variant="page"
          code={k.code}
          title={long ? KO60 : k.title}
          description={k.text}
          actions={
            <>
              <BackButton
                variant="outline"
                label={c.back}
                fallbackHref="/screens/products"
              />
              <ButtonLink href="/screens/products">{c.home}</ButtonLink>
            </>
          }
        />
      )}
    </>
  )
}
