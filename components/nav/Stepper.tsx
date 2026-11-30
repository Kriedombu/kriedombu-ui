"use client"

// 79 단계 표시(명세 60의 79 · 05 60-3 · 60·70-6 · 60·70-7) — 여러 화면에 나뉜 일의 순서와 지금 자리. 막대 + 이름(1A), 강조색 없음
// 막대는 바탕 위 채움 — 다음 · 이전으로 갈 때 채움이 늘고 줆 0.3초(CSS 전환만 · nav.css · W2 D2 79)
// 끝난 단계와 확인 필요 단계는 앱이 href를 주면 링크. 상태는 글 뒤 숨은 글로(색만으로 전하지 않음), 아이콘은 끝남 체크 · 확인 필요 ×(원 없음)
// 이름이 잘리면 풍선(링크가 아닌 단계도 Truncate 규칙), 지금 단계는 자르지 않고 제 글 폭까지 넓어진다(나머지가 줄어듦)
// 지금 자리(aria-current="step")는 isCurrent — 주지 않으면 state "now". 둘 이상이면 첫 것만, 없으면 없음
// 원본: 대런에 없음 · 견본 견본.jsx:48-49 · 178 · 비교7.jsx:11 · 부품.css:143
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { StatusIcon } from "../status/StatusIcon.tsx"
import { Truncate } from "../text/Truncate.tsx"
import { AppLink } from "../behavior/aria-router.tsx"

export type StepState = "done" | "now" | "error" | "todo"
export type Step = {
  id: string
  label: string
  state: StepState
  /** 끝남 · 확인 필요 단계에서만 링크가 된다 */
  href?: string
  /** 지금 자리 — 상태와 따로(지금 단계에 오류가 난 때) */
  isCurrent?: boolean
}

export type StepperProps = DomProps & {
  steps: readonly Step[]
  /** 이름 — 기본 stepper.label(「진행 단계」) */
  label?: string
}

export function Stepper({ steps, label, ...rest }: StepperProps) {
  const copy = useCopy().stepper
  const marked = steps.some((s) => s.isCurrent !== undefined)
  const current = steps.findIndex((s) =>
    marked ? s.isCurrent : s.state === "now"
  )
  return (
    <ol
      {...domProps(rest)}
      data-slot="stepper"
      aria-label={label ?? copy.label}
      className="kui-stepper"
    >
      {steps.map((s, i) => {
        const isNow = i === current
        const isLink =
          Boolean(s.href) && (s.state === "done" || s.state === "error")
        const body = (
          <>
            <i aria-hidden="true" className="kui-step-bar" />
            <span className="kui-step-name">
              {s.state === "done" && <StatusIcon kind="success" size={14} />}
              {s.state === "error" && <StatusIcon kind="danger" size={14} />}
              {isNow ? (
                <span className="kui-step-now">{s.label}</span>
              ) : (
                <Truncate isFocusable={!isLink}>{s.label}</Truncate>
              )}
              <span className="kui-sr-only"> {copy[s.state]}</span>
            </span>
          </>
        )
        return (
          <li
            key={s.id}
            data-state={s.state}
            data-current={isNow ? "" : undefined}
            aria-current={isNow ? "step" : undefined}
            className="kui-step"
          >
            {isLink ? (
              <AppLink href={s.href} className="kui-step-link">
                {body}
              </AppLink>
            ) : (
              body
            )}
          </li>
        )
      })}
    </ol>
  )
}
