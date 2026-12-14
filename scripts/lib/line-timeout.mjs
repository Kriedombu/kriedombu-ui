// 테스트 단위의 바깥 시간 제한 — 브라우저를 띄우는 테스트 도구(scripts/check-*.mjs · scripts/lib/visual-shots.mjs)가 같이 쓴다
// 원인 패턴: 「안쪽 기다림이 풀리지 않으면 바깥에 시간 제한이 없어 명령 전체가 소리 없이 멈춤」 — page.evaluate · context.close에는 시간 제한이 없고,
//   파이어폭스는 프레임(rAF) 약속이 풀리지 않는 일이 있다(Mozilla 1937118 · Playwright 30399 · 부하 30회 중 1번 출력 없이 멈춤 — 2026-12-01).
//   근거: Playwright Test는 테스트마다 timeout(기본 30초)을 두고, 넘으면 그 테스트 이름으로 실패하고 fixture(context · page)를 닫는다 — 같은 생각을 우리 테스트 도구에
// 사용법:
//   const LIMIT = unitLimit(120_000)   // 테스트 도구마다의 기본값(머리 주석에 이유) — 환경 변수 LINE_TIMEOUT_MS가 있으면 그 값
//   await runUnit(`${engine} · ${slug} · ${name}`, LIMIT, async (own) => {
//     const ctx = own(await browser.newContext(...))   // own()에 맡긴 것은 단위가 끝나든 넘든 닫는다(닫기도 CLOSE_MS 뒤 넘어감)
//     ...
//   })
//   - 단위가 LIMIT 안에 끝나지 않으면 「<이름> — N초 안에 끝나지 않음(멈춤)」 오류로 거절한다 — 맡긴 것을 먼저 닫아 안쪽의 멈춘 기다림도 풀어 준다
//   - closeWithin(x): 닫기 하나(브라우저 · 맥락 · 페이지)를 시간 제한과 함께 — 멈춘 쪽은 닫기도 멈출 수 있다
// 다시 생기지 않게: check:test-waits ⑦이 `.launch(`를 호출하는 scripts/*.mjs · scripts/lib/*.mjs가 runUnit을 쓰는지 본다
// LINE_TIMES=1이면 끝날 때 가장 긴 단위 셋을 찍는다 — 테스트 도구마다의 기본값을 측정한 값으로 정할 때

import { execFile } from "node:child_process"
import { readdir, stat } from "node:fs/promises"
import { homedir } from "node:os"
import { join } from "node:path"

/** 운영체제 기록 읽기(journalctl) 상한 — 못 읽으면 「못 읽음」으로 넘어간다(실패 줄을 늦추지 않게) */
const OS_READ_MS = 5_000

/** 닫기 하나를 기다리는 상한 */
export const CLOSE_MS = 10_000

/** 테스트 도구의 기본값 — LINE_TIMEOUT_MS가 있으면 그 값(위반 주입 · 느린 기계) */
export function unitLimit(fallbackMs) {
  const v = process.env.LINE_TIMEOUT_MS
  if (v === undefined || v === "") return fallbackMs
  const n = Number(v)
  if (!Number.isFinite(n) || n <= 0)
    throw new Error(`LINE_TIMEOUT_MS=${v} — 0보다 큰 밀리초`)
  return n
}

/** 닫기 하나 — CLOSE_MS 안에 끝나지 않으면 기다리지 않고 넘어간다. 닫기의 오류(이미 닫힘)는 삼킨다 */
export async function closeWithin(target, ms = CLOSE_MS) {
  if (!target?.close) return
  let timer
  await Promise.race([
    Promise.resolve()
      .then(() => target.close())
      .catch(() => {}),
    new Promise((ok) => {
      timer = setTimeout(ok, ms)
      timer.unref?.()
    }),
  ]).finally(() => clearTimeout(timer))
}

/** 실패 한 줄 — 「<이름> — <오류 첫 줄>」. 시간 초과 오류는 이미 이름을 담아 그대로. 엔진 기록(err.kuiEngine)은 자르지 않고 끝에 붙인다 */
export const failLine = (name, err, max = 300) => {
  const tail = err?.kuiEngine ? ` — 엔진: ${err.kuiEngine}` : ""
  const msg = String(err?.message ?? err).split("\n")[0]
  const first = (tail && msg.endsWith(tail) ? msg.slice(0, -tail.length) : msg)
    .slice(0, max)
    .concat(tail)
  return err?.unitTimeout ? first : `${name} — ${first}`
}

/**
 * 커널 기록 줄(journalctl -k -o short-iso)을 짧게 — segfault는 「시각 프로세스[pid] segfault at 주소 in 라이브러리」, 처리되지 않은 신호는 「시각 프로세스 fatal signal n」, 메모리 부족(OOM)은 그 줄 앞 140자.
 * 원인 패턴: 리눅스 기계 webkit theme-toggle 「엔진: 페이지 충돌」(게이트 e8b5736 · 4,346건 중 1)이 남긴 것은 그 말뿐이라, 메모리 부족인지 엔진 결함인지를
 * 사람이 기계에서 journalctl을 따로 캐서야 갈랐다(2026-12-07 결정 157 — WPE ThreadedCompositor 주소 0 segfault · OOM 0)
 */
export function kernelNotes(text, max = 3) {
  const out = []
  for (const raw of String(text).split("\n")) {
    const m = raw.match(/^(\S+)\s+\S+\s+kernel:\s+(.*)$/)
    if (!m) continue
    const time = m[1].match(/T(\d\d:\d\d:\d\d)/)?.[1] ?? m[1]
    const body = m[2]
    let sig
    const seg = body.match(/(\S+\[\d+\]): segfault at (\S+).*? in ([^\s[]+)/)
    if (seg) out.push(`${time} ${seg[1]} segfault at ${seg[2]} in ${seg[3]}`)
    // 처리되지 않은 신호로 죽음(커널 print_fatal_signals — SIGABRT 등 segfault 줄이 없는 충돌 · 리눅스 기계 chromium 「potentially unexpected fatal signal 11.」 2026-12-07)
    else if (
      (sig = body.match(/^(.*?):?\s*potentially unexpected fatal signal (\d+)/))
    )
      out.push(`${time} ${sig[1]} fatal signal ${sig[2]}`)
    else if (
      /segfault|general protection|traps:|Out of memory|oom-kill|Killed process/.test(
        body
      )
    )
      out.push(`${time} ${body.slice(0, 140)}`)
  }
  return out.slice(-max)
}

const run = (cmd, args) =>
  new Promise((ok) =>
    execFile(cmd, args, { timeout: OS_READ_MS }, (err, stdout) =>
      ok(err ? null : String(stdout))
    )
  )

/**
 * 엔진이 사라진 단위의 운영체제 쪽 증거 — 리눅스: since(밀리초) 뒤의 커널 기록(journalctl -k — 암호 없이 읽힘 · dmesg는 sudo)에서 segfault · OOM 줄,
 * 맥: ~/Library/Logs/DiagnosticReports에 since 뒤 생긴 충돌 보고 파일 이름. 못 읽으면 「없음 · 못 읽음」. read는 테스트가 갈아 끼운다
 */
export async function osEvidence(
  since,
  { platform = process.platform, read = run } = {}
) {
  const from = Math.floor(since / 1000) - 5
  if (platform === "linux") {
    const text = await read("journalctl", [
      "-k",
      "--since",
      `@${from}`,
      "--no-pager",
      "-q",
      "-o",
      "short-iso",
    ])
    if (text === null) return "커널: 못 읽음(journalctl)"
    const notes = kernelNotes(text)
    return `커널: ${notes.length ? notes.join(" · ") : "segfault · OOM 없음"}`
  }
  if (platform === "darwin") {
    const dir = join(homedir(), "Library/Logs/DiagnosticReports")
    const names = await readdir(dir).catch(() => null)
    if (names === null) return "충돌 보고: 못 읽음(DiagnosticReports)"
    const fresh = []
    for (const n of names) {
      const t = await stat(join(dir, n)).then(
        (x) => x.mtimeMs,
        () => 0
      )
      if (t >= from * 1000) fresh.push(n)
    }
    return `충돌 보고: ${fresh.length ? fresh.slice(-3).join(" · ") : "없음"}`
  }
  return `운영체제 기록: 보지 않음(${platform})`
}

const slowest = []
if (process.env.LINE_TIMES === "1")
  process.once("exit", () => {
    const top = slowest.sort((a, b) => b.ms - a.ms).slice(0, 3)
    console.error(
      `가장 긴 단위(LINE_TIMES): ${top.map((x) => `${x.name} ${(x.ms / 1000).toFixed(1)}초`).join(" · ") || "없음"}`
    )
  })

/**
 * 엔진 쪽 사라짐 기록 — own()에 맡긴 맥락(BrowserContext)의 페이지 · 맡긴 페이지(Page)마다 충돌(crash) · 테스트 도구가 닫기 전의 닫힘,
 * 맥락이 속한 브라우저의 끊김(disconnected)을 gone에 적는다. 원인 패턴: 리눅스 기계 webkit tooltip UC-63-04(게이트 ae6ca8c · 4,328건 중 1)가
 * 「page.evaluate: Target page, context or browser has been closed」만 남겨 엔진 충돌인지 테스트의 닫음인지 가를 수 없었다(결정 141).
 * 근거: Playwright Page 「crash」 이벤트(페이지 프로세스가 죽음) · Browser 「disconnected」(브라우저 프로세스가 죽거나 닫힘)
 */
function watchGone(x, gone, state) {
  if (typeof x?.on !== "function") return
  // 엔진 이름 · 버전 — 사라진 뒤에는 묻지 못하므로 맡길 때 적어 둔다
  const br =
    typeof x.pages === "function" ? x.browser?.() : x.context?.().browser?.()
  if (br && !state.engine)
    state.engine = `${br.browserType?.().name?.() ?? "엔진"} ${br.version?.() ?? "버전 모름"}`
  const onPage = (p) => {
    p.once("crash", () =>
      gone.add("페이지 충돌(page crash — 엔진의 페이지 프로세스가 죽음)")
    )
    p.once("close", () => {
      if (!state.closing) gone.add("페이지가 테스트 중에 닫힘")
    })
  }
  if (typeof x.pages === "function") {
    x.pages().forEach(onPage)
    x.on("page", onPage)
    x.once("close", () => {
      if (!state.closing) gone.add("맥락이 테스트 중에 닫힘")
    })
    const b = x.browser?.()
    if (b && typeof b.on === "function") {
      const onDis = () => {
        if (!state.closing)
          gone.add("브라우저 끊김(disconnected — 엔진 프로세스가 죽음)")
      }
      b.once("disconnected", onDis)
      state.offs.push(() => b.off("disconnected", onDis))
    }
  } else if (typeof x.isClosed === "function") onPage(x)
}

/**
 * 이름 붙은 단위 하나를 시간 제한과 함께 돈다. fn(own) — own(x)는 x를 맡기고 x를 돌려준다
 * 돌려줌: fn의 값 · 넘으면 Error(「<이름> — N초 안에 끝나지 않음(멈춤)」 · .unitTimeout = true)
 */
export async function runUnit(name, ms, fn) {
  const owned = []
  const gone = new Set()
  const state = { closing: false, offs: [], engine: "" }
  const own = (x) => {
    if (x) {
      owned.push(x)
      watchGone(x, gone, state)
    }
    return x
  }
  const t0 = Date.now()
  let timer
  let over = false
  const work = Promise.resolve()
    .then(() => fn(own))
    .catch(async (err) => {
      // 엔진 쪽에서 사라진 것이 있으면 실패 줄에 붙인다(「Target … has been closed」만으로는 충돌 · 끊김 · 테스트의 닫음을 가를 수 없다)
      // 충돌 · 끊김이면 엔진 버전과 운영체제 쪽 증거(커널 segfault · OOM)도 — 메모리 부족인지 엔진 결함인지가 결과 파일에서 갈린다(결정 157)
      if (gone.size && err instanceof Error) {
        const parts = [...gone]
        if (parts.some((g) => /충돌|끊김/.test(g))) {
          if (state.engine) parts.push(`버전 ${state.engine}`)
          parts.push(await osEvidence(t0))
        }
        err.kuiEngine = parts.join(" · ")
        err.message = `${err.message.split("\n")[0]} — 엔진: ${err.kuiEngine}`
      }
      throw err
    })
  // 넘은 뒤의 거절(맡긴 것을 닫아 풀린 안쪽 기다림)은 받는 이가 없다 — 처리되지 않은 거절로 프로세스가 죽지 않게
  work.catch(() => {})
  try {
    return await Promise.race([
      work,
      new Promise((_, no) => {
        timer = setTimeout(() => {
          over = true
          no(
            Object.assign(
              new Error(
                `${name} — ${ms / 1000}초 안에 끝나지 않음(멈춤 · LINE_TIMEOUT_MS ${ms})`
              ),
              { unitTimeout: true }
            )
          )
        }, ms)
      }),
    ])
  } finally {
    clearTimeout(timer)
    // 맡긴 것을 모두 닫는다(끝났든 넘었든 — 하나하나 CLOSE_MS 상한) — 이 닫음은 엔진 쪽 사라짐이 아니다
    state.closing = true
    for (const off of state.offs) off()
    await Promise.all(owned.map((x) => closeWithin(x)))
    if (!over && process.env.LINE_TIMES === "1")
      slowest.push({ name, ms: Date.now() - t0 })
  }
}
