"use client"

// 테마와 밀도 — 설정 메뉴가 아니라 차이를 보인다. 같은 조각(Sample)을 스코프만 바꿔 나란히 놓고, 아래 수치는 그 자리의 실물을 잰 값이다(손으로 적지 않음)
import { useEffect, useRef, useState, type ReactNode } from "react"

import {
  Button,
  ButtonGroup,
  Checkbox,
  Field,
  Panel,
  Row,
  Scope,
  Stack,
  StatusBadge,
  useTheme,
  type Density,
  type Radius,
  type ThemeMode,
} from "kriedombu-ui"

import SEEDS from "../../_themes/seeds.json"
import { usePlay } from "./play"

function Sample({ title }: { title: string }) {
  return (
    <Panel
      title={title}
      actions={<StatusBadge tone="success">공개</StatusBadge>}
    >
      <Stack gap="item">
        <Field label="프로젝트 이름" defaultValue="2027 상반기 계획" />
        <Checkbox defaultSelected>변경 내용을 팀에 알립니다</Checkbox>
        <ButtonGroup>
          <Button variant="outline">취소</Button>
          <Button>저장</Button>
        </ButtonGroup>
      </Stack>
    </Panel>
  )
}

/** 스코프 하나의 칸 — 그 테마의 페이지 바탕을 칠한다(Scope는 바탕을 칠하지 않음) */
function Pane({
  caption,
  children,
  ...scope
}: {
  caption: ReactNode
  children: ReactNode
  theme?: string
  mode?: ThemeMode
  density?: Density
  radius?: Radius
}) {
  return (
    <figure className="in-pane">
      <Scope {...scope}>
        <div className="in-pane-b">{children}</div>
      </Scope>
      <figcaption className="in-pane-c">{caption}</figcaption>
    </figure>
  )
}

type Sizes = {
  control: string
  input: string
  font: string
  radius: string
  panel: string
}
const px = (v: number) => `${Math.round(v * 10) / 10}px`

/** 안의 실물을 잰다 — 버튼 높이 · 입력 높이 · 버튼 글 크기 · 버튼 radius */
function Measured({
  children,
  show,
}: {
  children: ReactNode
  show: readonly (keyof Sizes)[]
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [sizes, setSizes] = useState<Sizes | null>(null)
  useEffect(() => {
    const read = () => {
      const button = ref.current?.querySelector("button")
      const input = ref.current?.querySelector(
        "input[type=text], input:not([type])"
      )
      if (!button || !input) return
      const cs = getComputedStyle(button)
      setSizes({
        control: px(button.getBoundingClientRect().height),
        input: px(input.getBoundingClientRect().height),
        font: cs.fontSize,
        radius: cs.borderTopLeftRadius,
        panel: getComputedStyle(input).borderTopLeftRadius,
      })
    }
    read()
    addEventListener("resize", read)
    return () => removeEventListener("resize", read)
  }, [])
  const NAMES: Record<keyof Sizes, string> = {
    control: "버튼 높이",
    input: "입력 높이",
    font: "버튼 글",
    radius: "버튼 radius",
    panel: "입력 radius",
  }
  return (
    <div ref={ref}>
      {children}
      <dl className="in-meas">
        {show.map((k) => (
          <div key={k}>
            <dt>{NAMES[k]}</dt>
            <dd>{sizes ? sizes[k] : "—"}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

const DENSITY: readonly [Density, string, string][] = [
  ["compact", "촘촘", "표 · 어드민처럼 한 화면에 많이 놓을 때"],
  ["regular", "보통", "일반 웹 화면"],
  ["roomy", "넉넉", "터치 화면 · 읽기 중심"],
]

export function Themes() {
  const { theme: mode } = useTheme()
  const play = usePlay()
  return (
    <div className="in-th">
      <div className="in-th-part">
        <h3 className="in-h3">웹과 어드민, 라이트와 다크</h3>
        <p className="in-note">
          이름 붙은 테마 둘에 모드 둘 — 같은 코드를 스코프만 바꿔 놓았습니다.
          어드민은 페이지 바탕에 옅은 색이 돌고 패널이 그 위에 뜹니다.
        </p>
        <div className="in-panes" data-count="4">
          <Pane
            theme="web"
            mode="light"
            density="regular"
            caption="웹 · 라이트"
          >
            <Sample title="프로젝트 설정" />
          </Pane>
          <Pane theme="web" mode="dark" density="regular" caption="웹 · 다크">
            <Sample title="프로젝트 설정" />
          </Pane>
          <Pane
            theme="admin"
            mode="light"
            density="regular"
            caption="어드민 · 라이트"
          >
            <Sample title="프로젝트 설정" />
          </Pane>
          <Pane
            theme="admin"
            mode="dark"
            density="regular"
            caption="어드민 · 다크"
          >
            <Sample title="프로젝트 설정" />
          </Pane>
        </div>
      </div>

      <div className="in-th-part">
        <h3 className="in-h3">밀도 셋</h3>
        <p className="in-note">
          밀도 하나를 고르면 컨트롤 높이 · 글 크기 · 안쪽 여백이 함께 바뀝니다.
          아래 수치는 이 자리의 컴포넌트를 잰 값입니다.
        </p>
        <div className="in-panes" data-count="3">
          {DENSITY.map(([d, name, when]) => (
            <Pane
              key={d}
              theme={play.theme}
              density={d}
              caption={
                <>
                  <b>{name}</b> <code>{d}</code> — {when}
                </>
              }
            >
              <Measured show={["control", "input", "font"]}>
                <Sample title="프로젝트 설정" />
              </Measured>
            </Pane>
          ))}
        </div>
      </div>

      <div className="in-th-part">
        <h3 className="in-h3">Radius 둘</h3>
        <div className="in-panes" data-count="2">
          <Pane
            theme={play.theme}
            density="regular"
            radius="base"
            caption={
              <>
                <b>기본</b> <code>base</code>
              </>
            }
          >
            <Measured show={["radius", "panel"]}>
              <Sample title="프로젝트 설정" />
            </Measured>
          </Pane>
          <Pane
            theme={play.theme}
            density="regular"
            radius="up"
            caption={
              <>
                <b>둥글게</b> <code>up</code>
              </>
            }
          >
            <Measured show={["radius", "panel"]}>
              <Sample title="프로젝트 설정" />
            </Measured>
          </Pane>
        </div>
      </div>

      <div className="in-th-part">
        <h3 className="in-h3">시드 색 하나에서 테마 한 벌</h3>
        <p className="in-note">
          색 하나를 주면 라이트와 다크의 역할 값 한 벌을 만들고 대비를
          검사합니다. 아래는 시드 {SEEDS.length}개로 만든 테마의 같은 버튼과
          체크박스입니다. 지금 모드({mode === "dark" ? "다크" : "라이트"})의
          값으로 그려집니다.
        </p>
        <ul className="in-seeds">
          {SEEDS.map((s) => (
            <li key={s.id}>
              <Scope theme={s.id}>
                <div className="in-seed">
                  <Row gap="tight" align="center" isWrap={false}>
                    <Button size="sm">저장</Button>
                    <Checkbox defaultSelected>선택</Checkbox>
                  </Row>
                  <span className="in-seed-n">
                    {`${s.name.replace(/\(.*\)$/, "")} `}
                    <code>{s.seed}</code>
                  </span>
                </div>
              </Scope>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
