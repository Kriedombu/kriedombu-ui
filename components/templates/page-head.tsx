// 틀의 머리 · 행동 · 알림 자리(안쪽 도우미 — 내보내지 않음). 머리는 83 PageHead, 행동은 kui 단추만 그린다
// 행동이 둘 이상이면 9 ButtonGroup(보조 왼쪽 · 주 오른쪽 — 명세 10의 4 · 규칙 12), 주 행동 하나면 단추 하나
import { Children, Fragment, isValidElement, type ReactNode } from "react"

import { Button } from "../button/Button.tsx"
import { ButtonGroup } from "../button/ButtonGroup.tsx"
import { ButtonLink } from "../button/ButtonLink.tsx"
import { PrintButton } from "../button/PrintButton.tsx"
import { domProps } from "../core/dom-props.ts"
import { Skeleton, SkeletonGroup } from "../status/Skeleton.tsx"
import { StatusBadge } from "../status/StatusBadge.tsx"
import { PageHead } from "../text/PageHead.tsx"
import type {
  PageAction,
  PageHeader,
  PageHeadSlots,
  SecondaryAction,
} from "./types.ts"

function actionOf(a: SecondaryAction, variant: "primary" | "outline") {
  const { label } = a
  const attrs = domProps(a)
  if ("print" in a && a.print)
    return <PrintButton key={`p-${label}`} {...attrs} label={label} />
  if ("href" in a && a.href)
    return (
      <ButtonLink key={a.href} {...attrs} variant={variant} href={a.href}>
        {label}
      </ButtonLink>
    )
  if ("type" in a && a.type === "submit")
    return (
      <Button
        key={`s-${label}`}
        {...attrs}
        variant={variant}
        type="submit"
        isPending={a.isPending}
      >
        {label}
      </Button>
    )
  const p = a as Extract<PageAction, { onPress: () => void }>
  return (
    <Button
      key={`b-${label}`}
      {...attrs}
      variant={variant}
      isPending={p.isPending}
      onPress={p.onPress}
    >
      {label}
    </Button>
  )
}

/** 행동 줄 — 보조가 있으면 ButtonGroup(주 단추가 처리 중이면 보조 잠김), 주 하나면 단추 하나 */
export function actionsOf({
  primaryAction,
  secondaryActions,
}: Pick<PageHeadSlots, "primaryAction" | "secondaryActions">): ReactNode {
  const primary = primaryAction ? actionOf(primaryAction, "primary") : null
  if (!secondaryActions) return primary
  const pending =
    primaryAction && "isPending" in primaryAction
      ? Boolean(primaryAction.isPending)
      : false
  return (
    <ButtonGroup isPending={pending}>
      {secondaryActions.map((a) => actionOf(a, "outline"))}
      {primary}
    </ButtonGroup>
  )
}

/** 머리 줄 — 숨은 제목이면 h1 하나, 아니면 83 PageHead(상위 링크 · 제목 · 상태 · 설명 · 번호 · 행동) */
export function HeadSlot({
  header,
  actions,
}: {
  header?: PageHeader
  actions?: ReactNode
}) {
  if (!header) return null
  if (header.isHidden)
    return (
      <h1 className="kui-sr-only" data-slot="page-title">
        {header.title}
      </h1>
    )
  return (
    <PageHead
      title={header.title}
      size={header.size}
      description={header.description}
      meta={header.meta}
      parentLink={header.parentLink}
      back={header.parentLink ? undefined : header.back}
      badge={
        header.badge ? (
          <StatusBadge tone={header.badge.tone}>
            {header.badge.label}
          </StatusBadge>
        ) : undefined
      }
      actions={actions ?? undefined}
    />
  )
}

/** 조각(<>…</>)을 풀어 그릴 것이 있는지 — 조건부 알림이 모두 false인 조각은 빈 자리 */
function hasContent(node: ReactNode): boolean {
  return Children.toArray(node).some((x) =>
    isValidElement<{ children?: ReactNode }>(x) && x.type === Fragment
      ? hasContent(x.props.children)
      : true
  )
}

/** 머리 아래 알림 자리 — 비면(조각 안이 모두 비어도) 그리지 않음 */
export function NoticeSlot({ notice }: { notice?: ReactNode }) {
  if (!hasContent(notice)) return null
  return (
    <div className="kui-page-notice" data-slot="page-notice">
      {notice}
    </div>
  )
}

/** 불러오는 중이면 본문을 뼈대 묶음으로 — Polaris SkeletonPage 꼴(틀이 불러오는 중 꼴을 정함). 머리(header)가 없으면 제목 자리 뼈대(40%)를 본문 위에 */
export function BodySlot({
  header,
  loading,
  children,
}: {
  header?: PageHeader
  loading?: PageHeadSlots["loading"]
  children: ReactNode
}) {
  if (!loading) return children
  return (
    <SkeletonGroup {...domProps(loading)} label={loading.label}>
      <div className="kui-page-body">
        {header ? null : <Skeleton width="40%" />}
        {children}
      </div>
    </SkeletonGroup>
  )
}
