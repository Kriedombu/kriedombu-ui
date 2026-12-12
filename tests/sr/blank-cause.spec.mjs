// 빈줄 원인 가르기 탐침(결정 183 N2) — NVDA 3차 · 4차에서 「빈줄」이 새로 난 페이지마다 의심 요소를 하나씩 끄고 다시 듣는다.
// 1차(2026-12-10 · 스팀덱 · 964e959 — docs/스크린-리더-고칠것.md 「빈줄 원인 가르기」): 시각적으로 숨긴 텍스트 공백 의사 요소 · aria-hidden 요소 · 빈 숨긴 요소를
//   끄는 variant 셋으로 banner · 차트는 가렸고(고침 576a9eb) editable-table 입력 칸 뒤 · tabs 「링크, 배송 안내」 뒤 · command-result 그룹 · 영역 끝 앞뒤 ·
//   site-frame · plain-frame · split-pane 템플릿 끝은 셋 다 원인이 아니었다(choice-card · radio-group은 났다 안 났다 함).
// 2차(이 버전): 그 위치의 요소를 variant마다 끈다 —
//   모든의사요소끔(모든 요소의 ::before · ::after — 시각적으로 숨긴 텍스트 밖의 공백 · 그림 글자) · 빈블록끔(글 · 그림 · 입력 · 이름 없는 블록 — 칸막이 · 자리 잡기) ·
//   영역끔(랜드마크 · region · group · fieldset의 역할을 none — 「영역 끝」 · 「그룹 끝」 경계) · 입력칸끔(input · textarea · select) ·
//   공백접기(white-space normal — 글 안 줄바꿈이 줄로 살아남는 것)
//   포커스칸끔(컨트롤이 아닌데 tabindex가 붙은 컨테이너 — 탭 패널 · 스크롤 영역)
//   기본은 그대로 · 빈블록끔 · 영역끔 · 포커스칸끔 · 입력칸끔. 모든의사요소끔 · 공백접기는 맥 Chromium으로 미리 세어 이 페이지들에서 바꿀 것이 없어 기본에서 뺐다
//   (시각적으로 숨긴 텍스트 밖 의사 요소 글은 필수 표시 「*」(대체 글 빈 것)뿐 — 1차 의사요소끔과 같음 · 줄바꿈을 살리는 공백 설정에 줄바꿈 글이 든 요소 0 · 2026-12-11)
//   1차 variant(의사요소끔 · 숨김요소끔 · 빈감춤끔)과 그 둘도 BLANK_VARIANTS로 고를 수 있다
// 함께 잼: 화면 배치(useScreenLayout — NVDA 사용자 기본값은 켬 · 기록은 끔) 켬 = BLANK_LAYOUT=1(결과 폴더 blank-cause-layout) ·
//   페이지 여는 시간(openMs — editable-table이 기록 조건에서 hydratedPage 시간을 넘긴 일) · 불안정은 BLANK_REPEAT=n(같은 variant n번)
// 대조: list · checkbox(1차에서 빈줄 0)
// 돌리기: `pnpm sr:record blank-cause.spec` → .sr-out/<스크린 리더>-probe/blank-cause[-layout]/<slug>--<꼴>[--n].json(빈줄 수 · 앞뒤 줄 · 읽은 말 · openMs)
// 환경: BLANK_PARTS=페이지,… · BLANK_VARIANTS=variant,… · BLANK_LAYOUT=1 · BLANK_REPEAT=n
import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"

import { openReady } from "../lib.mjs"
import { ALL, LIVE } from "./blank-variants.mjs"
import { READER, WIN, enterWebContent, test, walk } from "./reader.mjs"

const LAYOUT = process.env.BLANK_LAYOUT === "1"
const OUT = path.resolve(
  `.sr-out/${READER}-probe/blank-cause${LAYOUT ? "-layout" : ""}`
)
mkdirSync(OUT, { recursive: true })

const SLUGS = (
  process.env.BLANK_PARTS ??
  "editable-table,tabs,command-result,site-frame,plain-frame,split-pane,choice-card,radio-group,list,checkbox"
)
  .split(",")
  .filter(Boolean)
const REPEAT = Math.max(1, Number(process.env.BLANK_REPEAT ?? 1))

const PICK = (
  process.env.BLANK_VARIANTS ?? "그대로,빈블록끔,영역끔,포커스칸끔,입력칸끔"
)
  .split(",")
  .filter(Boolean)
const unknown = PICK.filter((n) => !ALL.some(([name]) => name === n))
if (unknown.length)
  throw new Error(`빈줄 탐침 — 없는 패턴: ${unknown.join(" · ")}`)
const VARIANTS = ALL.filter(([name]) => PICK.includes(name))

test.use({ extraHTTPHeaders: { "x-kui-view": "canvas" } })
// 기록(record.spec)과 같은 설정 — 강조 끔 · 화면 배치는 끔(BLANK_LAYOUT=1이면 켬)
if (WIN)
  test.use({
    nvdaStartOptions: {
      capture: "initial",
      settings: {
        virtualBuffers: { useScreenLayout: LAYOUT },
        vision: {
          NVDAHighlighter: {
            enabled: false,
            highlightFocus: false,
            highlightNavigator: false,
            highlightBrowseMode: false,
          },
        },
      },
    },
  })

const isBlank = (s) => /(^|, )빈줄$/.test(s ?? "") || s === "blank"

for (const slug of SLUGS)
  for (const [name, fn] of VARIANTS)
    for (let n = 1; n <= REPEAT; n++)
      test(`빈줄 원인 — ${slug} · ${name}${REPEAT > 1 ? ` · ${n}` : ""}`, async ({
        page,
        sr,
        browserName,
      }) => {
        const t0 = Date.now()
        await openReady(page, `/parts/${slug}`)
        const openMs = Date.now() - t0
        if (fn) await page.evaluate(fn, LIVE)
        const first = await enterWebContent(page, sr, browserName)
        const { said, end, repeated, stalled } = await walk(
          sr,
          undefined,
          first
        )
        const where = said.flatMap((s, i) =>
          isBlank(s)
            ? [{ at: i + 1, prev: said[i - 1], next: said[i + 1] }]
            : []
        )
        writeFileSync(
          path.join(OUT, `${slug}--${name}${REPEAT > 1 ? `--${n}` : ""}.json`),
          JSON.stringify(
            {
              reader: READER,
              slug,
              variant: name,
              layout: LAYOUT,
              openMs,
              end,
              repeated,
              stalled,
              steps: said.length,
              blanks: where.length,
              where,
              said,
            },
            null,
            1
          ) + "\n"
        )
      })
