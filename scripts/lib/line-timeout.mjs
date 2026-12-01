// 시험 단위의 바깥 시간 제한 — 브라우저를 띄우는 시험기(scripts/check-*.mjs · scripts/lib/visual-shots.mjs)가 같이 쓴다
// 원인 꼴: 「안쪽 기다림이 풀리지 않으면 바깥에 시간 제한이 없어 명령 전체가 소리 없이 멈춤」 — page.evaluate · context.close에는 시간 제한이 없고,
//   파이어폭스는 그림 틀(rAF) 약속이 풀리지 않는 일이 있다(Mozilla 1937118 · Playwright 30399 · 부하 30바퀴 중 1번 출력 없이 멈춤 — 2026-12-01).
//   근거: Playwright Test는 시험마다 timeout(기본 30초)을 두고, 넘으면 그 시험 이름으로 실패하고 fixture(context · page)를 닫는다 — 같은 생각을 우리 시험기에
// 쓰는 법:
//   const LIMIT = unitLimit(120_000)   // 시험기마다의 기본값(머리 주석에 까닭) — 환경 변수 LINE_TIMEOUT_MS가 있으면 그 값
//   await runUnit(`${engine} · ${slug} · ${name}`, LIMIT, async (own) => {
//     const ctx = own(await browser.newContext(...))   // own()에 맡긴 것은 단위가 끝나든 넘든 닫는다(닫기도 CLOSE_MS 뒤 넘어감)
//     ...
//   })
//   - 단위가 LIMIT 안에 끝나지 않으면 「<이름> — N초 안에 끝나지 않음(멈춤)」 오류로 거절한다 — 맡긴 것을 먼저 닫아 안쪽의 멈춘 기다림도 풀어 준다
//   - closeWithin(x): 닫기 하나(브라우저 · 맥락 · 쪽)를 시간 제한과 함께 — 멈춘 쪽은 닫기도 멈출 수 있다
// 다시 생기지 않게: check:test-waits ⑦이 `.launch(`를 부르는 scripts/*.mjs · scripts/lib/*.mjs가 runUnit을 쓰는지 본다
// LINE_TIMES=1이면 끝날 때 가장 긴 단위 셋을 찍는다 — 시험기마다의 기본값을 잰 값으로 정할 때

/** 닫기 하나를 기다리는 상한 */
export const CLOSE_MS = 10_000

/** 시험기의 기본값 — LINE_TIMEOUT_MS가 있으면 그 값(위반 주입 · 느린 기계) */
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

/** 실패 한 줄 — 「<이름> — <오류 첫 줄>」. 시간 초과 오류는 이미 이름을 담아 그대로 */
export const failLine = (name, err, max = 300) => {
  const first = String(err?.message ?? err)
    .split("\n")[0]
    .slice(0, max)
  return err?.unitTimeout ? first : `${name} — ${first}`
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
 * 이름 붙은 단위 하나를 시간 제한과 함께 돈다. fn(own) — own(x)는 x를 맡기고 x를 돌려준다
 * 돌려줌: fn의 값 · 넘으면 Error(「<이름> — N초 안에 끝나지 않음(멈춤)」 · .unitTimeout = true)
 */
export async function runUnit(name, ms, fn) {
  const owned = []
  const own = (x) => {
    if (x) owned.push(x)
    return x
  }
  const t0 = Date.now()
  let timer
  let over = false
  const work = Promise.resolve().then(() => fn(own))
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
    // 맡긴 것을 모두 닫는다(끝났든 넘었든 — 하나하나 CLOSE_MS 상한)
    await Promise.all(owned.map((x) => closeWithin(x)))
    if (!over && process.env.LINE_TIMES === "1")
      slowest.push({ name, ms: Date.now() - t0 })
  }
}
