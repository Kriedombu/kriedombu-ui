"use client"

// 파운데이션 — 토큰 장부와 실물을 나란히 둔다. 장부의 줄을 고르면 그 토큰이 닿는 자리를 옆 실물에서 보인다.
//   그 변수만 잠깐 바꿔 보고 계산된 스타일이 달라진 요소를 찾아 테두리로 표시한다(값은 곧바로 되돌림 — 실물의 색 · 크기는 그대로)
// 값 칸은 손으로 적지 않는다 — 실물 영역의 계산된 값(getComputedStyle)을 읽는다
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react"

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
  Tabs,
  TextLink,
  useTheme,
} from "kriedombu-ui"

import { usePlay } from "./play"

type Token = { name: string; use: string }
type Group = {
  id: string
  label: string
  kind: "color" | "size"
  note: string
  tokens: readonly Token[]
}

const GROUPS: readonly Group[] = [
  {
    id: "color",
    label: "색 역할",
    kind: "color",
    note: "컴포넌트는 색 값이 아니라 역할을 읽습니다. 테마는 역할마다 라이트 · 다크 값을 한 벌씩 줍니다.",
    tokens: [
      { name: "--action", use: "주 버튼의 바탕" },
      { name: "--action-foreground", use: "주 버튼의 글" },
      { name: "--accent", use: "체크박스 · 스위치의 선택 표시" },
      { name: "--foreground", use: "본문 글" },
      { name: "--muted", use: "도움말 · 덧말" },
      { name: "--link", use: "글 링크" },
      { name: "--field-border", use: "입력 필드의 테두리" },
      { name: "--control-line", use: "보조 버튼의 테두리" },
      { name: "--surface", use: "패널 바탕" },
      { name: "--danger", use: "오류 테두리 · 오류 글" },
      { name: "--success-soft", use: "성공 배지의 바탕" },
      { name: "--success-soft-foreground", use: "성공 배지의 글" },
    ],
  },
  {
    id: "type",
    label: "타이포그래피",
    kind: "size",
    note: "글 크기는 쓰임마다 토큰으로 정해 두었습니다. 밀도가 바뀌면 함께 바뀌고, 화면은 크기를 직접 적지 않습니다.",
    tokens: [
      { name: "--kui-s", use: "패널 제목" },
      { name: "--kui-b", use: "본문" },
      { name: "--kui-x", use: "덧말 · 도움말" },
      { name: "--kui-c-fs", use: "버튼 글" },
      { name: "--kui-i-fs", use: "입력 글" },
      { name: "--kui-ch-fs", use: "배지 글" },
    ],
  },
  {
    id: "size",
    label: "크기와 간격",
    kind: "size",
    note: "컨트롤 높이 · 안쪽 여백 · 컴포넌트 사이 간격을 토큰이 정합니다. 간격은 부모 컴포넌트가 쥡니다.",
    tokens: [
      { name: "--kui-c-h", use: "버튼 높이" },
      { name: "--kui-i-h", use: "입력 높이" },
      { name: "--kui-c-px", use: "버튼 좌우 여백" },
      { name: "--kui-i-px", use: "입력 좌우 여백" },
      { name: "--kui-card-p", use: "패널 안쪽 여백" },
      { name: "--kui-k", use: "항목 사이 간격" },
      { name: "--kui-space-2", use: "간격 스케일 2단계" },
    ],
  },
  {
    id: "radius",
    label: "Radius",
    kind: "size",
    note: "radius는 쓰임마다 따로 정해 두었습니다. 화면은 「기본」과 「둥글게」 가운데 하나만 고릅니다.",
    tokens: [
      { name: "--kui-c-r", use: "버튼" },
      { name: "--kui-i-r", use: "입력" },
      { name: "--kui-card-r", use: "패널 · 카드" },
      { name: "--kui-ch-r", use: "배지 · 칩" },
    ],
  },
]

const PROBED = [
  "fontSize",
  "lineHeight",
  "height",
  "paddingLeft",
  "paddingTop",
  "borderTopLeftRadius",
  "rowGap",
  "columnGap",
] as const
const INHERITED = new Set(["fontSize", "lineHeight"])
type Box = { x: number; y: number; w: number; h: number }

/** 그 변수만 바꿔 보고 계산된 스타일이 달라진 요소의 상자 — 물려받은 글 크기 · 자식 때문에 늘어난 높이는 뺀다 */
const COLORS = [
  "color",
  "backgroundColor",
  "borderTopColor",
  "fill",
  "stroke",
] as const
const COLOR_INHERITED = new Set(["color", "fill", "stroke"])

/** 그 변수만 바꿔 보고(곧바로 되돌림) 계산된 스타일이 달라진 요소의 상자.
 * 물려받아 달라진 것(글 크기 · 글 색)은 맨 위 요소만, 자식 때문에 늘어난 높이 · 두께 0인 테두리의 색은 뺀다 */
function probe(root: HTMLElement, token: string, kind: Group["kind"]): Box[] {
  const els = [...root.querySelectorAll<HTMLElement>("*")].filter(
    (el) => !el.classList.contains("in-fd-box")
  )
  const props: readonly string[] = kind === "color" ? COLORS : PROBED
  const inherited = kind === "color" ? COLOR_INHERITED : INHERITED
  const read = () =>
    els.map((el) => {
      const cs = getComputedStyle(el) as unknown as Record<string, string>
      const own = props.map((p) =>
        p === "borderTopColor" && cs.borderTopWidth === "0px" ? "" : cs[p]
      )
      if (kind !== "color") return own
      // 체크 표시 · 스위치 손잡이처럼 가상 요소가 칠하는 자리
      const before = getComputedStyle(el, "::before").backgroundColor
      const after = getComputedStyle(el, "::after").backgroundColor
      return [...own, before, after]
    })
  const names = kind === "color" ? [...props, "::before", "::after"] : props
  root.setAttribute("data-probing", "")
  const now = getComputedStyle(root).getPropertyValue(token).trim()
  const before = read()
  root.style.setProperty(
    token,
    kind === "color" ? "#ff00ff" : `calc(${now} + 3px)`
  )
  const after = read()
  root.style.removeProperty(token)
  root.removeAttribute("data-probing")
  const changed = els.map((_, i) =>
    names.filter((_p, k) => before[i][k] !== after[i][k])
  )
  const index = new Map(els.map((el, i) => [el, i]))
  const base = root.getBoundingClientRect()
  const out: Box[] = []
  els.forEach((el, i) => {
    const own = changed[i].filter((p) => {
      if (inherited.has(p)) {
        const parent = el.parentElement
          ? index.get(el.parentElement)
          : undefined
        return parent === undefined || !changed[parent].includes(p)
      }
      if (p === "height")
        return ![...el.querySelectorAll<HTMLElement>("*")].some((c) => {
          const k = index.get(c)
          return k !== undefined && changed[k].length > 0
        })
      return true
    })
    if (own.length === 0) return
    const r = el.getBoundingClientRect()
    if (r.width === 0 || r.height === 0) return
    out.push({
      x: r.left - base.left,
      y: r.top - base.top,
      w: r.width,
      h: r.height,
    })
  })
  return out
}

function Specimen() {
  return (
    <Panel
      title="프로젝트 설정"
      description="12월 14일에 수정했습니다"
      actions={<StatusBadge tone="success">공개</StatusBadge>}
    >
      <Stack gap="item">
        <Field
          label="프로젝트 이름"
          defaultValue="2027 상반기 계획"
          description="팀원 모두에게 보이는 이름입니다."
        />
        <Field
          label="담당자 이메일"
          type="email"
          defaultValue="planning@"
          errorMessage="이메일 형식이 아닙니다."
        />
        <Checkbox defaultSelected>변경 내용을 팀에 알립니다</Checkbox>
        <Row gap="item" justify="between">
          <TextLink href="/foundations">색 역할 문서</TextLink>
          <ButtonGroup>
            <Button variant="outline">취소</Button>
            <Button>저장</Button>
          </ButtonGroup>
        </Row>
      </Stack>
    </Panel>
  )
}

export function Foundations() {
  const [group, setGroup] = useState(GROUPS[0].id)
  const [picked, setPicked] = useState<string | null>("--action")
  const [values, setValues] = useState<Record<string, string>>({})
  const [boxes, setBoxes] = useState<Box[]>([])
  const rootRef = useRef<HTMLDivElement>(null)
  const { theme } = useTheme()
  const play = usePlay()
  const now = GROUPS.find((g) => g.id === group) ?? GROUPS[0]

  // 값 칸 — 실물 영역의 계산된 값
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    // 표시 색을 칠하는 영역 밖(스코프)에서 읽는다 — 고른 역할의 값이 표시 색으로 읽히지 않게
    const cs = getComputedStyle(root.parentElement ?? root)
    const next: Record<string, string> = {}
    for (const g of GROUPS)
      for (const t of g.tokens)
        next[t.name] = cs.getPropertyValue(t.name).trim()
    setValues(next)
  }, [theme, play.theme])

  const measure = useCallback(() => {
    const root = rootRef.current
    if (!root || !picked) return setBoxes([])
    setBoxes(probe(root, picked, now.kind))
  }, [picked, now.kind])
  // 테마 · 모드가 바뀌면 다시 잰다(색이 달라져 닿는 자리의 상자는 같아도 값이 바뀜)
  useLayoutEffect(measure, [measure, play.theme, theme])
  useEffect(() => {
    addEventListener("resize", measure)
    return () => removeEventListener("resize", measure)
  }, [measure])

  return (
    <div className="in-fd">
      <div className="in-fd-ledger">
        <Tabs
          label="토큰 묶음"
          variant="underline"
          selectedKey={group}
          onSelectionChange={(k) => {
            const g = GROUPS.find((x) => x.id === k) ?? GROUPS[0]
            setGroup(g.id)
            setPicked(g.tokens[0].name)
          }}
          items={GROUPS.map((g) => ({
            id: g.id,
            label: g.label,
            content: (
              <Stack gap="item">
                <p className="in-note">{g.note}</p>
                <ul className="in-ledger" aria-label={`${g.label} 토큰`}>
                  {g.tokens.map((t) => (
                    <li key={t.name}>
                      <button
                        type="button"
                        className="in-ledger-row"
                        aria-pressed={picked === t.name}
                        onClick={() =>
                          setPicked(picked === t.name ? null : t.name)
                        }
                      >
                        {g.kind === "color" && (
                          <span
                            className="in-ledger-sw"
                            aria-hidden="true"
                            style={{ background: values[t.name] }}
                          />
                        )}
                        <code className="in-ledger-n">{t.name}</code>
                        <span className="in-ledger-u">{t.use}</span>
                        <span className="in-ledger-v">
                          {values[t.name] ?? ""}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </Stack>
            ),
          }))}
        />
      </div>
      <div className="in-fd-stage">
        <Scope theme={play.theme} density="regular" radius="base">
          <div className="in-fd-live" ref={rootRef}>
            <Specimen />
            {boxes.map((b, i) => (
              <span
                key={i}
                className="in-fd-box"
                aria-hidden="true"
                style={{ left: b.x, top: b.y, width: b.w, height: b.h }}
              />
            ))}
          </div>
        </Scope>
        <p className="in-note" aria-live="polite">
          {picked ? (
            <>
              <code>{picked}</code>
              {`을 읽는 자리 ${boxes.length}곳에 테두리를 그렸습니다.`}
            </>
          ) : (
            "장부에서 토큰을 고르면 닿는 자리가 표시됩니다."
          )}
        </p>
      </div>
    </div>
  )
}
