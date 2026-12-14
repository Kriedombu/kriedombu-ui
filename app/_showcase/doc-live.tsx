"use client"

// 문서 페이지의 「움직이는 실물」 — 색 역할 값 읽기 · 모션 재생 · 예제 페이지 템플릿 · 테마 설정 줄 · 스코프 예.
// 모두 사이트 전체 미리보기 설정(intro/play.tsx)을 따른다
import { useCallback, useLayoutEffect, useRef, useState } from "react"

import {
  Alert,
  Button,
  ButtonLink,
  Checkbox,
  Columns,
  Field,
  Panel,
  Row,
  Scope,
  SegmentedControl,
  Stack,
  Switch,
  useTheme,
} from "kriedombu-ui"

import { PlayControls, PlayScope, usePlay } from "./intro/play"

/** 색 역할 표 — 고른 테마 · 모드에서 그 역할의 실제 값을 읽어 보인다 */
export function RoleTable({
  label,
  roles,
}: {
  label: string
  roles: readonly string[]
}) {
  const root = useRef<HTMLTableElement>(null)
  const play = usePlay()
  const { theme } = useTheme()
  const [values, setValues] = useState<Record<string, string>>({})
  const measure = useCallback(() => {
    const el = root.current
    if (!el) return
    const cs = getComputedStyle(el)
    setValues(
      Object.fromEntries(
        roles.map((r) => [r, cs.getPropertyValue(`--${r}`).trim()])
      )
    )
  }, [roles])
  useLayoutEffect(measure, [measure, play.theme, theme])
  return (
    <PlayScope>
      <table ref={root} className="sc-roles" aria-label={label}>
        <thead>
          <tr>
            <th scope="col">역할</th>
            <th scope="col">CSS 변수</th>
            <th scope="col">지금 값</th>
          </tr>
        </thead>
        <tbody>
          {roles.map((r) => (
            <tr key={r}>
              <th scope="row">
                <span
                  className="sc-role-sw"
                  style={{ background: `var(--${r})` }}
                  aria-hidden="true"
                />
                {r}
              </th>
              <td>
                <code>{`var(--${r})`}</code>
              </td>
              <td>
                <code>{values[r] || "—"}</code>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </PlayScope>
  )
}

/** 모션 — 「재생」을 누르면 줄마다 그 토큰의 시간 · easing으로 점이 옮겨 간다 */
export function MotionDemo({
  label,
  rows,
}: {
  label: string
  rows: readonly {
    token: string
    value: string
    use: string
    duration: string
    ease: string
  }[]
}) {
  const [on, setOn] = useState(false)
  return (
    <div className="sc-mo">
      <Row gap="item" align="center">
        <Button variant="outline" onPress={() => setOn((v) => !v)}>
          {on ? "다시 재생" : "재생"}
        </Button>
        <span className="sc-src">
          동작 줄이기를 켠 기기에서는 옮겨 가지 않고 바로 바뀝니다.
        </span>
      </Row>
      <table className="sc-mo-t" aria-label={label}>
        <thead>
          <tr>
            <th scope="col">토큰</th>
            <th scope="col">값</th>
            <th scope="col">쓰는 곳</th>
            <th scope="col">모션</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.token}>
              <th scope="row">
                <code>{`--kui-${r.token}`}</code>
              </th>
              <td>{r.value}</td>
              <td>{r.use}</td>
              <td>
                <span className="sc-mo-track" aria-hidden="true">
                  <span
                    className="sc-mo-dot"
                    data-on={on ? "" : undefined}
                    style={{
                      transitionDuration: `var(--kui-${r.duration})`,
                      transitionTimingFunction: `var(--kui-${r.ease})`,
                    }}
                  />
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const WIDTHS = [
  { value: "wide", label: "넓게" },
  { value: "narrow", label: "좁게 390" },
]

/** 예제 페이지 템플릿 — 그림이 아니라 그 주소를 그대로 띄운다. 너비를 바꿔 좁은 화면의 배치를 본다 */
export function ExampleFrame({ src, title }: { src: string; title: string }) {
  const [width, setWidth] = useState("wide")
  return (
    <Stack gap="item">
      <Row gap="item" align="end" justify="between" isWrap>
        <SegmentedControl
          label="너비"
          options={WIDTHS}
          value={width}
          onChange={(v) => v && setWidth(v)}
        />
        <ButtonLink href={src} variant="outline" target="_blank">
          새 탭에서 열기
        </ButtonLink>
      </Row>
      <div className="in-pt-frame" data-width={width}>
        <iframe src={src} title={title} loading="lazy" />
      </div>
    </Stack>
  )
}

/** 테마 적용 — 설정 줄(사이트 전체 미리보기 설정) + 그 값으로 그려지는 실물 */
export function ThemeLive() {
  return (
    <div className="sc-ex">
      <PlayControls idPrefix="theming" />
      <PlayScope>
        <div className="sc-ex-pv">
          <Stack gap="card">
            <Row gap="item" isWrap>
              <Button>저장</Button>
              <Button variant="outline">취소</Button>
              <Checkbox defaultSelected>약관에 동의합니다</Checkbox>
              <Switch defaultSelected>알림 받기</Switch>
            </Row>
            <Field
              label="상호"
              name="theming-company"
              defaultValue="주식회사 한빛"
            />
            <Alert tone="success" title="저장했습니다" />
          </Stack>
        </div>
      </PlayScope>
    </div>
  )
}

/** 스코프 — 같은 패널을 바깥 값 그대로 / density="roomy" 스코프 안에 */
export function ScopeLive() {
  return (
    <div className="sc-ex">
      <PlayScope>
        <div className="sc-ex-pv">
          <Columns count={2}>
            <Panel title="바깥 값 그대로" headingLevel={3}>
              <Stack gap="item">
                <Field label="이름" name="scope-a" />
                <Row gap="item">
                  <Button>저장</Button>
                </Row>
              </Stack>
            </Panel>
            <Scope density="roomy">
              <Panel title='density="roomy"' headingLevel={3}>
                <Stack gap="item">
                  <Field label="이름" name="scope-b" />
                  <Button>저장</Button>
                </Stack>
              </Panel>
            </Scope>
          </Columns>
        </div>
      </PlayScope>
    </div>
  )
}

/** 밀도 · radius 견줌 — 같은 컴포넌트를 값마다 한 칸씩(테마는 미리보기 설정) */
export function AxisLive({
  axis,
  values,
}: {
  axis: "density" | "radius"
  values: readonly { id: string; label: string }[]
}) {
  const { theme } = usePlay()
  return (
    <div className="sc-axis" data-count={values.length}>
      {values.map((v) => (
        <Scope
          key={v.id}
          theme={theme}
          {...(axis === "density"
            ? {
                density: v.id as "compact" | "regular" | "roomy",
                radius: "base",
              }
            : { radius: v.id as "base" | "up", density: "regular" })}
        >
          <div className="sc-axis-c">
            <span className="sc-axis-l">{v.label}</span>
            <Stack gap="item">
              <Field label="상호" name={`axis-${axis}-${v.id}`} />
              <Row gap="item" isWrap>
                <Button>저장</Button>
                <Button variant="outline">취소</Button>
              </Row>
              <Checkbox defaultSelected>기본 배송지로</Checkbox>
            </Stack>
          </div>
        </Scope>
      ))}
    </div>
  )
}
