"use client"

// 견본 신청 칸 — 공용 명령 패널(components/command)에 견본 계약을 잇는다
//   고르기 = 단위(미리 알림은 서버가 계산한 eligibility) · 옵션 = 기한 있음/없음 · 보내기 = POST /requests(Idempotency-Key)
// 견본 화면(/sample)과 프리셋 견본(/presets/<id>)이 같이 쓴다 — 결과 · 안내의 링크는 그 화면의 경로(links)로
// 결과 뒤 router.refresh() — 서버 화면이 단위 상태를 새로 읽는다. 다만 다시 읽지 않는 둘(backlog 40): 다시 할 수 있는 실패
//   (연결 끊김 · 5xx — 끊긴 채 다시 읽으면 Next가 문서째 이동으로 넘겨 브라우저 오류 화면이 된다) · 401(다시 읽으면 손님 안내가 결과를 덮는다)
// 템플릿 전용(잎은 lib/sample째 지운다)
import { useRef } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Alert } from "@heroui/react"

import {
  type CommandOutcome,
  CommandPanel,
  type CommandSelection,
} from "@/components/command/command-panel"
import {
  NETWORK_PROBLEM,
  UNEXPECTED_PROBLEM,
  createRequest,
  isRetryable,
} from "@/lib/api/client"
import type {
  CreateRequestResult,
  ItemDetail,
  RequestOption,
  RequestRejectionCode,
  Settings,
} from "@/lib/api/types"
import {
  REQUEST_REJECTED_TITLE,
  isRequestRejectionCode,
  requestRejectionDetail,
} from "@/lib/api/messages"
import { cn } from "@/lib/utils"

import { addDays, formatDate } from "./format"
import { optionLabel, unitKindLabel, unitStatusLabel } from "./labels"
import { NOT_ALLOWED_OPTION_REASON, unitBlockedReason } from "./messages"
import type { DetailState } from "./states"

const link = "font-semibold text-link underline underline-offset-4"

/** 결과 · 안내가 가리키는 화면 — 내 신청 · 항목 목록 */
export type RequestLinks = { me: string; list: string }

const myRequests = (links: RequestLinks) => (
  <Link href={links.me} className={link}>
    내 신청 보기
  </Link>
)

const REVIEW_REJECT: Partial<Record<DetailState, RequestRejectionCode>> = {
  "reject-unavailable": "UNIT_NOT_AVAILABLE",
  "reject-restricted": "RESTRICTED_FOR_BASIC",
  "reject-option": "OPTION_NOT_ALLOWED",
  "reject-limit": "REQUEST_LIMIT_REACHED",
}

export function RequestPanel({
  item,
  settings,
  review,
  links = { me: "/sample/me", list: "/sample" },
}: {
  item: ItemDetail
  settings: Settings
  review: DetailState | null
  links?: RequestLinks
}) {
  const MY_REQUESTS = myRequests(links)
  const router = useRouter()
  const here = usePathname()
  // 이번 결과 뒤 서버 화면을 다시 읽을까(위 머리 주석)
  const reread = useRef(true)
  const unitOf = (id: string) => item.units.find((u) => u.id === id)
  const allowedOptions: RequestOption[] = item.units.find((u) => u.eligibility)
    ?.eligibility?.options ?? ["dated"]
  const endsAt = (option: string | null) =>
    option === "dated" ? addDays(settings.today, settings.datedDays) : null

  const choices = item.units.map((u) => ({
    id: u.id,
    label: `${u.location.name} · ${unitKindLabel[u.kind]} 단위`,
    detail: u.mine ? "신청됨 · 내 신청" : unitStatusLabel[u.status],
    blockedReason: unitBlockedReason(u, settings),
  }))
  const options = (["dated", "open"] as const).map((id) => ({
    id,
    label: optionLabel[id],
    detail:
      id === "dated"
        ? `${settings.datedDays}일 뒤에 끝나요`
        : "종료일 없이 이용해요",
    blockedReason: allowedOptions.includes(id)
      ? undefined
      : NOT_ALLOWED_OPTION_REASON,
  }))

  const success = (r: CreateRequestResult): CommandOutcome => ({
    kind: "success",
    title: "신청했어요",
    text: r.request.endsAt
      ? `${r.request.location.name} 단위를 ${formatDate(r.request.endsAt)}까지 이용해요.`
      : `${r.request.location.name} 단위를 종료일 없이 이용해요.`,
    warning: r.limitReached
      ? `이제 신청 한도(${settings.requestLimit}개)를 모두 썼어요. 새로 신청하려면 진행 중인 신청 하나를 취소해 주세요.`
      : undefined,
    action: MY_REQUESTS,
  })

  async function submit(
    sel: CommandSelection,
    key: string
  ): Promise<CommandOutcome> {
    const r = await createRequest(
      { unitId: sel.choice, option: (sel.option ?? "dated") as RequestOption },
      key
    )
    reread.current = r.ok || (!isRetryable(r) && r.status !== 401)
    if (r.ok) return success(r.data)
    if (isRetryable(r))
      return {
        kind: "error",
        title: "신청하지 못했어요",
        text: r.problem.detail ?? NETWORK_PROBLEM.detail,
      }
    // detail이 비었으면(problem+json의 detail은 선택 칸) 그 거절 코드의 계약 문구, 모르는 코드면 예상 밖 응답의 문구 +
    // 「새로고침」(문서째 다시 연다 — 앱 안 이동이 아니라 <a>). 예상 밖 응답(backlog 39)도 같은 다음 할 일(backlog 41)
    const code = r.problem.code
    const text =
      r.problem.detail ||
      (isRequestRejectionCode(code)
        ? requestRejectionDetail(code, settings)
        : undefined)
    return {
      kind: "rejected",
      title: r.problem.title || REQUEST_REJECTED_TITLE,
      text: text ?? UNEXPECTED_PROBLEM.detail ?? "",
      action:
        !text || code === UNEXPECTED_PROBLEM.code ? (
          <a href={here} className={link}>
            새로고침
          </a>
        ) : code === "REQUEST_LIMIT_REACHED" ? (
          MY_REQUESTS
        ) : null,
    }
  }

  return (
    <CommandPanel
      heading="신청하기"
      choiceLabel="단위 선택"
      choices={choices}
      optionLabel="옵션"
      options={options}
      optionControl={review === "options-radio" ? "radio" : "toggle"}
      summary={(sel) => {
        const u = unitOf(sel.choice)
        const ends = endsAt(sel.option)
        return (
          <>
            <span className="font-semibold">{u?.location.name}</span>에서{" "}
            {ends ? (
              <>
                <span className="font-semibold">{formatDate(ends)}</span>까지
                이용해요
              </>
            ) : (
              "종료일 없이 이용해요"
            )}
          </>
        )
      }}
      notice={<NoChoiceNotice item={item} settings={settings} links={links} />}
      submitLabel="신청하기"
      blockedSubmitLabel="신청할 수 없어요"
      confirm={{
        title: "이대로 신청할까요?",
        confirmLabel: "신청하기",
        pendingLabel: "신청하는 중…",
        body: (sel) => {
          const u = unitOf(sel.choice)
          const ends = endsAt(sel.option)
          return (
            <>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                <dt className="text-muted">항목</dt>
                <dd className="font-semibold">{item.title}</dd>
                <dt className="text-muted">단위</dt>
                <dd>
                  {u?.location.name} · {u && unitKindLabel[u.kind]} 단위
                </dd>
                <dt className="text-muted">옵션</dt>
                <dd>
                  {optionLabel[(sel.option ?? "dated") as RequestOption]}
                  {ends ? ` — ${formatDate(ends)}에 끝나요` : " — 종료일 없음"}
                </dd>
              </dl>
              <p className="mt-3 text-sm text-muted">
                신청한 뒤에도 내 신청에서 취소할 수 있어요.
              </p>
            </>
          )
        },
      }}
      onSubmit={submit}
      onSettled={() => {
        if (reread.current) router.refresh()
      }}
      review={reviewProps(review, item, settings, success, MY_REQUESTS)}
    />
  )
}

/** 고를 수 있는 단위가 하나도 없을 때 — 이유 + 다음에 할 일 */
function NoChoiceNotice({
  item,
  settings,
  links,
}: {
  item: ItemDetail
  settings: Settings
  links: RequestLinks
}) {
  const all = (code: RequestRejectionCode) =>
    item.units.every((u) => u.eligibility?.reasons.includes(code))
  const n: { title: string; text: string; next?: [string, string] } = all(
    "REQUEST_LIMIT_REACHED"
  )
    ? {
        title: "신청 한도를 모두 썼어요",
        text: `기본 등급은 한 번에 ${settings.requestLimit}개까지 신청할 수 있어요. 진행 중인 신청 하나를 취소하면 새로 신청할 수 있어요.`,
        next: [links.me, "내 신청 보기"],
      }
    : all("UNIT_NOT_AVAILABLE")
      ? {
          title: "지금 신청할 수 있는 단위가 없어요",
          text: "모든 단위가 신청됐거나 사용 중이에요. 다른 항목을 찾아보세요.",
          next: [links.list, "다른 항목 보기"],
        }
      : {
          title: "지금 이 항목은 신청할 수 없어요",
          text: "단위마다 이유를 적었어요.",
        }
  return (
    <Alert status="warning">
      <Alert.Indicator />
      <Alert.Content className="gap-1">
        <Alert.Title>{n.title}</Alert.Title>
        <Alert.Description>{n.text}</Alert.Description>
        {n.next && (
          <Link href={n.next[0]} className={cn("mt-1 text-sm", link)}>
            {n.next[1]}
          </Link>
        )}
      </Alert.Content>
    </Alert>
  )
}

/** 검토 상태 — 서버를 부르지 않고 그 결과를 그대로 보인다(문구는 목이 내는 것과 같다) */
function reviewProps(
  review: DetailState | null,
  item: ItemDetail,
  settings: Settings,
  success: (r: CreateRequestResult) => CommandOutcome,
  MY_REQUESTS: React.ReactNode
) {
  if (!review) return undefined
  if (review === "confirm") return { open: true }
  if (review === "pending") return { open: true, pending: true }
  if (review === "network-error")
    return {
      outcome: {
        kind: "error",
        title: "신청하지 못했어요",
        text: NETWORK_PROBLEM.detail,
      } satisfies CommandOutcome,
    }
  const code = REVIEW_REJECT[review]
  if (code)
    return {
      outcome: {
        kind: "rejected",
        title: REQUEST_REJECTED_TITLE,
        text: requestRejectionDetail(code, settings),
        action: code === "REQUEST_LIMIT_REACHED" ? MY_REQUESTS : null,
      } satisfies CommandOutcome,
    }
  const unit = item.units.find((u) => u.eligibility?.allowed) ?? item.units[0]
  if (unit && (review === "success" || review === "success-warning"))
    return {
      outcome: success({
        limitReached: review === "success-warning",
        request: {
          id: "rq-review",
          item: { id: item.id, title: item.title, subtitle: item.subtitle },
          unitId: unit.id,
          location: unit.location,
          option: "dated",
          createdAt: settings.today,
          endsAt: addDays(settings.today, settings.datedDays),
          status: "active",
        },
      }),
    }
  return undefined
}
