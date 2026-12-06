"use client"

// G11 문서째 다시 열기 후보(docs/빈틈-G-조사.md G11 절 「판정 항목과 그리는 법」) — 명령 결과(CommandResult)의 「다음 할 일」 자리에
// 「새로고침」을 후보마다 지금 부품으로 그린다. 구현이 아니다(권고 나 — CommandResult reload · ReloadButton — 는 아직 없어 action 노드로 흉내).
// 셸은 웹 자리(SiteFrame > DetailPage > 옆칸 신청 판). 결과는 미리 채움(initial — 저절로 읽히지 않는다)
// 질의(모르는 값은 첫 값 = 권고):
//   as=button|link|text|leaf — 판정 1 · 5: 테두리 sm 단추 · TextLink isStandalone(글 링크) · 글 단추(Button text sm) · 잎 지금 꼴(날 <a> + 손 글 링크 꼴)
//   label=screen|plain — 판정 4: 「화면 새로고침」(command.refresh) · 「새로고침」(alert.reload)
//   do=reload|refresh|anchor|soft — 판정 2(그림 없음 · 눌러 보기): location.reload() · router.refresh() ·
//     잎 결함 재현(문서째 usePathname() 주소로 — 질의가 떨어짐) · 앱 안 이동(지금 TextLink 그대로 — 같은 주소로 Next Link).
//     as=leaf만 기본이 anchor(잎이 실제로 하는 일)
//   place=data|button|link — 판정 3: 「조립 꼴」 판의 코드만 바뀐다(그림은 같음)
//   with=alone|retry — 판정 6: retry면 결과 자료에 retry도 넣어 RetryButton과 나란히
//   shot=1 — 그림용: 동작 확인 · 조립 꼴 판을 그리지 않는다(문서를 연 시각이 그림마다 달라서)
// 동작 확인 값(문서를 연 시각 · 주소 · 기록 수)은 붙은 뒤(effect)에만 채운다 — 서버 그림과 어긋나지 않게
import { useEffect, useState, type MouseEvent, type ReactNode } from "react"
import { usePathname, useRouter } from "next/navigation"
import {
  Button,
  CodeBlock,
  CommandResultProvider,
  CommandResultSlot,
  DetailList,
  DetailPage,
  Panel,
  SiteFrame,
  Stack,
  TextLink,
  useCopy,
  type CommandResult,
} from "kriedombu-ui"
import { NextNavLocation } from "kriedombu-ui/next"

import "../g11.css"
import type { GapQuery } from "./slugs"

const BASE = "/gap/g11"
const NAV = [
  { href: BASE, label: "수업" },
  { href: `${BASE}?at=request`, label: "신청 내역" },
  { href: `${BASE}?at=help`, label: "도움말" },
]

function pick<T extends string>(v: string | undefined, all: readonly T[]) {
  return (all as readonly string[]).includes(v ?? "") ? (v as T) : all[0]
}

type Do = "reload" | "refresh" | "anchor" | "soft"
type Opt = {
  as: "button" | "link" | "text" | "leaf"
  label: "screen" | "plain"
  do: Do
  place: "data" | "button" | "link"
  with: "alone" | "retry"
  shot: boolean
}

function options(q: GapQuery): Opt {
  const as = pick(q.as, ["button", "link", "text", "leaf"] as const)
  const dos = ["reload", "refresh", "anchor", "soft"] as const
  return {
    as,
    label: pick(q.label, ["screen", "plain"] as const),
    // 잎 지금 꼴은 잎이 실제로 하는 일(질의를 버린 주소로 문서째)이 기본
    do: as === "leaf" && !dos.includes(q.do as Do) ? "anchor" : pick(q.do, dos),
    place: pick(q.place, ["data", "button", "link"] as const),
    with: pick(q.with, ["alone", "retry"] as const),
    shot: q.shot === "1",
  }
}

/** 지금 주소(질의 그대로) — 서버도 아는 값이라 그리기 전에 만든다. 조각(#)은 서버가 모른다 */
function fullHref(q: GapQuery) {
  const s = new URLSearchParams(
    Object.entries(q).filter((e): e is [string, string] => e[1] !== undefined)
  ).toString()
  return s ? `${BASE}?${s}` : BASE
}

const DO_LABEL: Record<Do, string> = {
  reload: "문서째 다시 열기(location.reload())",
  refresh: "다시 읽기(router.refresh())",
  anchor: "잎 꼴 — 질의를 버린 주소로 문서째 이동",
  soft: "앱 안 이동 — 같은 주소로 Next Link(지금 TextLink)",
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

/** 판정 1 · 5 — 「새로고침」 요소. act는 누르면 하는 일(판정 2) */
function Refresh({
  o,
  text,
  href,
  act,
}: {
  o: Opt
  text: string
  href: string
  act: () => void
}) {
  // 글 링크 꼴 둘 — 링크 기본 이동을 막고 고른 일을 한다. 막지 않는 것은 둘: TextLink + soft(TextLink가 하는 그대로 — Next Link) ·
  // 날 <a> + anchor(잎이 하는 그대로 — 문서째 이동)
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (o.do === (o.as === "link" ? "soft" : "anchor")) return
    e.preventDefault()
    act()
  }
  if (o.as === "link")
    return (
      <TextLink
        href={href}
        isStandalone
        onClick={onClick}
        data-testid="refresh"
      >
        {text}
      </TextLink>
    )
  if (o.as === "leaf")
    // 잎 지금 꼴(웹 request-panel.tsx:130-145) — 날 <a>에 손 글 링크 꼴. 패키지 부품이 아니라 판정 페이지의 비교용 흉내
    return (
      <a
        href={href}
        onClick={onClick}
        className="demo-gap-g11-leaf"
        data-testid="refresh"
      >
        {text}
      </a>
    )
  return (
    <Button
      variant={o.as === "text" ? "text" : "outline"}
      size="sm"
      onPress={act}
      data-testid="refresh"
    >
      {text}
    </Button>
  )
}

const PLACE_CODE: Record<Opt["place"], string> = {
  data: `// 가 — 결과 자료에 켬/끔만. 글 · 꼴 · 하는 일은 시스템
show({
  kind: "error",
  title: "신청할 수 없습니다",
  text: "예상하지 못한 응답을 받았습니다.",
  reload: true,
})`,
  button: `// 나 — 공개 ReloadButton을 잎이 action 자리에 넣는다
show({
  kind: "error",
  title: "신청할 수 없습니다",
  text: "예상하지 못한 응답을 받았습니다.",
  action: <ReloadButton />,
})`,
  link: `// 다 — 링크에 문서째 prop(React Router reloadDocument와 같은 이름). 주소는 잎이 적는다
show({
  kind: "error",
  title: "신청할 수 없습니다",
  text: "예상하지 못한 응답을 받았습니다.",
  action: (
    <TextLink href={지금주소} reloadDocument isStandalone>
      새로고침
    </TextLink>
  ),
})`,
}

/** 동작 확인 — 누른 뒤 문서가 다시 열렸는지(연 시각) · 클라이언트 상태(누른 수) · 주소 · 기록 수 */
function Watch({ o, pressed, qk }: { o: Opt; pressed: number; qk: string }) {
  const [seen, setSeen] = useState<{
    origin: string
    url: string
    history: number
  } | null>(null)
  useEffect(() => {
    const read = () =>
      setSeen({
        origin: String(Math.round(performance.timeOrigin)),
        url: location.pathname + location.search + location.hash,
        history: history.length,
      })
    read()
    window.addEventListener("hashchange", read)
    return () => window.removeEventListener("hashchange", read)
  }, [qk, pressed])
  const items: { label: ReactNode; value?: ReactNode; note?: ReactNode }[] = [
    { label: "고른 동작", value: DO_LABEL[o.do] },
    {
      label: "문서를 연 시각",
      value: seen?.origin,
      note: "performance.timeOrigin(밀리초) — 바뀌면 문서째 다시 열린 것입니다",
    },
    {
      label: "이 문서에서 누른 수",
      value: String(pressed),
      note: "클라이언트 상태 — 문서째 다시 열면 0으로 돌아갑니다",
    },
    {
      label: "지금 주소",
      value: seen?.url,
      note: "질의 · 조각이 남았는지 봅니다",
    },
    {
      label: "기록 수",
      value: seen ? String(seen.history) : undefined,
      note: "history.length — 늘면 뒤로 가기 기록이 쌓인 것입니다",
    },
  ]
  return (
    <Panel
      title="동작 확인"
      headingLevel={2}
      description="판정 페이지에서만 보이는 표시입니다. 「새로고침」을 누른 뒤 값을 봅니다."
      data-testid="watch"
    >
      <DetailList items={items} />
    </Panel>
  )
}

function Body() {
  return (
    <Panel title="수업 안내" headingLevel={2}>
      <DetailList
        items={[
          { label: "요일", value: "화 · 목" },
          { label: "시간", value: "19:30–20:30" },
          { label: "남은 자리", value: "4자리" },
        ]}
      />
    </Panel>
  )
}

function Demo({ o, q }: { o: Opt; q: GapQuery }) {
  const copy = useCopy()
  const router = useRouter()
  const pathname = usePathname()
  const [pressed, setPressed] = useState(0)
  const text = o.label === "plain" ? copy.alert.reload : copy.command.refresh
  // 잎 결함 재현 — usePathname()은 질의 · 조각을 버린다
  const href = o.do === "anchor" ? pathname : fullHref(q)
  const act = () => {
    setPressed((n) => n + 1)
    if (o.do === "reload") window.location.reload()
    else if (o.do === "refresh") router.refresh()
    else if (o.do === "anchor") window.location.assign(pathname)
    else router.push(fullHref(q))
  }
  const result: CommandResult = {
    kind: "error",
    title: "신청할 수 없습니다",
    text: "예상하지 못한 응답을 받았습니다. 화면을 새로 연 뒤 다시 시도해 주십시오.",
    action: <Refresh o={o} text={text} href={href} act={act} />,
    ...(o.with === "retry" && { retry: () => wait(200) }),
  }
  const qk = fullHref(q)
  return (
    <DetailPage
      header={{
        title: "요가 기초반",
        description: "명령 결과의 「새로고침」 후보를 보는 페이지입니다",
        parentLink: { href: BASE, label: "수업 목록" },
      }}
      aside={
        <>
          <Panel title="신청하기" headingLevel={2} id="apply">
            {/* 후보가 바뀌면 미리 채운 결과도 새로 */}
            <CommandResultProvider key={qk} initial={result}>
              <Stack>
                <CommandResultSlot data-testid="result" />
                <Button fullWidth>신청하기</Button>
              </Stack>
            </CommandResultProvider>
          </Panel>
          {!o.shot && <Watch o={o} pressed={pressed} qk={qk} />}
        </>
      }
    >
      <Body />
      {!o.shot && (
        <Panel title="조립 꼴" headingLevel={2} data-testid="place">
          <CodeBlock lang="tsx">{PLACE_CODE[o.place]}</CodeBlock>
        </Panel>
      )}
    </DetailPage>
  )
}

export function G11({ q }: { q: GapQuery }) {
  const o = options(q)
  return (
    <NextNavLocation>
      <SiteFrame
        data-testid="frame"
        brand={{ name: "견본 요가원", href: BASE }}
        nav={NAV}
        navTitle="견본 요가원"
        footer={{
          lines: [
            "(주)견본요가 · 대표 김견본",
            "사업자 등록 번호 000-00-00000",
          ],
          links: [{ href: `${BASE}?at=terms`, label: "이용약관" }],
        }}
      >
        <Demo o={o} q={q} />
      </SiteFrame>
    </NextNavLocation>
  )
}
