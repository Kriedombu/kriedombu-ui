// 92 PhotoManager — 명세 40의 테스트 · 유즈케이스 UC-92 · 05 40-22 · 23 · 24
import { axe } from "../axe.mjs"
import { WAIT_MS } from "../lib.mjs"

const q = (id, s = "") => `[data-testid="${id}"] ${s}`
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64"
)
const png = (name = "윗면.png") => ({
  name,
  mimeType: "image/png",
  buffer: PNG,
})
const jpg = (name = "옆면.jpg") => ({
  name,
  mimeType: "image/jpeg",
  buffer: PNG,
})
const heic = { name: "IMG_2041.HEIC", mimeType: "image/heic", buffer: PNG }
const bad = {
  name: "깨진.jpg",
  mimeType: "image/jpeg",
  buffer: Buffer.from("not an image"),
}

const add = (t, id, files) =>
  t.page.locator(q(id, '[data-photo-input="add"]')).setInputFiles(files)
const status = (t, id) => t.$(q(id, '[data-slot="photo-status"]')).textContent()
const waitStatus = (t, id, re) =>
  t.page.waitForFunction(
    ([s, src]) =>
      new RegExp(src).test(
        document.querySelector(
          `[data-testid="${s}"] [data-slot="photo-status"]`
        )?.textContent ?? ""
      ),
    [id, re.source],
    { timeout: WAIT_MS }
  )
const keys = (t, id) =>
  t.page
    .locator(q(id, "[data-photo-key]"))
    .evaluateAll((els) => els.map((el) => el.dataset.photoKey))
const coverKey = (t, id) =>
  t.page
    .locator(q(id, "[data-photo-key]"))
    .evaluateAll(
      (els) =>
        els.find((el) => el.querySelector('[data-slot="photo-cover"]'))?.dataset
          .photoKey ?? null
    )
const btn = (t, id, n, what) =>
  t.page
    .getByRole("button", { name: `이미지 ${n} ${what}`, exact: true })
    .and(t.page.locator(q(id, "*")))
const focused = (t) =>
  t.page.evaluate(
    () =>
      document.activeElement?.getAttribute("aria-label") ??
      document.activeElement?.textContent?.trim()
  )
const out = (t, id, k) => t.$(`@${id}-${k}`).textContent()

export default {
  slug: "photo-manager",
  tests: {
    "UC-92-01 한 장 업로드(0 → 1) — 점선 영역 도는 그림 → 사진 + 대표 · 상태 글 · 장수":
      async (t) => {
        await t.open()
        t.eq(
          await t.$(q("pm0", '[data-slot="empty-state"]')).textContent(),
          "이미지가 없습니다. 거래처 화면에는 분류 아이콘이 보입니다.",
          "빈 글(앱)"
        )
        // 늦은 응답(3초) — 업로드 중 모양을 시각에 매이지 않고 본다
        await t.$("@pm0-slow").click()
        await add(t, "pm0", [png()])
        const row = t.$(q("pm0", '[data-photo-pending="uploading"]'))
        await row.waitFor()
        t.eq(
          await row
            .locator(".kui-photo-box")
            .evaluate((el) => getComputedStyle(el).borderTopStyle),
          "dashed",
          "점선"
        )
        t.eq(
          await row
            .locator(".kui-photo-box")
            .evaluate((el) => getComputedStyle(el).borderTopColor),
          await t.token("@pm0", "field-border"),
          "점선 색"
        )
        t.eq(await row.locator(".kui-photo-spin").count(), 1, "도는 그림")
        await waitStatus(t, "pm0", /이미지 1을 업로드했습니다\(총 1장\)/)
        t.eq((await keys(t, "pm0")).length, 1, "사진 한 항목")
        t.eq(await coverKey(t, "pm0"), (await keys(t, "pm0"))[0], "대표")
        t.eq(
          await t.$(q("pm0", '[data-slot="photo-cover"]')).textContent(),
          "대표",
          "배지 글"
        )
        t.eq(
          await t.page
            .locator(q("pm0", '[data-slot="photo-cover"] svg'))
            .count(),
          1,
          "별"
        )
        t.eq(
          await t.$(q("pm0", '[data-slot="photo-count"]')).textContent(),
          "1 / 5장",
          "장수"
        )
      },
    "UC-92-02 여섯 장(한도 5 · 지금 2 · HEIC 1) — 한 장씩 차례로 · HEIC는 자리를 먹지 않음 · 넘친 파일은 올리지 않음":
      async (t) => {
        await t.open()
        await add(t, "pm2", [
          png("1.png"),
          heic,
          png("2.png"),
          png("3.png"),
          png("4.png"),
          png("5.png"),
        ])
        await waitStatus(t, "pm2", /업로드하지 못했습니다\(총/)
        t.eq(
          await status(t, "pm2"),
          "이미지 3장을 업로드하고 3장은 업로드하지 못했습니다(총 5장)",
          "끝 글"
        )
        t.eq(await out(t, "pm2", "upload"), "3", "요청 셋")
        t.eq(await out(t, "pm2", "inflight"), "1", "한 번에 하나")
        const failed = await t.page
          .locator(q("pm2", '[data-photo-pending="failed"]'))
          .evaluateAll((els) =>
            els.map((el) => [
              el.querySelector(".kui-photo-pending-name").textContent,
              el.querySelector(".kui-photo-why").textContent,
              Boolean(el.querySelector('[data-action="retry"]')),
            ])
          )
        t.eq(failed.length, 3, "실패 항목 셋")
        t.eq(
          failed[0],
          [
            "업로드하지 못했습니다 — IMG_2041.HEIC",
            "업로드할 수 없는 형식입니다 — JPG · PNG로 업로드해 주십시오(WebP도 됩니다).",
            false,
          ],
          "HEIC — 다시 없음"
        )
        t.eq(
          failed[1],
          [
            "업로드하지 못했습니다 — 4.png",
            "최대 장수를 넘어 업로드하지 않았습니다 — 이미지는 5장까지입니다. 하나를 삭제한 뒤 다시 업로드해 주십시오.",
            false,
          ],
          "넘침"
        )
        t.eq(
          await t.$(q("pm2", '[data-slot="photo-count"]')).textContent(),
          "5 / 5장",
          "장수"
        )
        t.eq(
          await t
            .$(q("pm2", '[data-slot="photo-upload"]'))
            .getAttribute("data-disabled"),
          "true",
          "가득 참"
        )
        await t.page
          .getByRole("button", { name: "IMG_2041.HEIC 알림 닫기" })
          .click()
        t.eq(
          await t.page
            .locator(q("pm2", '[data-photo-pending="failed"]'))
            .count(),
          2,
          "닫기"
        )
      },
    "깨진 파일 — 「이미지를 읽지 못했습니다」 · 다시 없음 · 요청 0": async (
      t
    ) => {
      await t.open()
      await add(t, "pm2", [bad])
      await t.$(q("pm2", '[data-photo-pending="failed"]')).waitFor()
      t.eq(
        await t.$(q("pm2", ".kui-photo-why")).textContent(),
        "이미지를 읽지 못했습니다 — 파일이 깨졌거나 이미지가 아닙니다.",
        "이유"
      )
      t.eq(
        await t.page.locator(q("pm2", '[data-action="retry"]')).count(),
        0,
        "다시 없음"
      )
      t.eq(await out(t, "pm2", "upload"), "0", "요청 없음")
    },
    "UC-92-03 · 05 40-22 가득 참 · 한도보다 많음 — 올리기만 막고 이유 · 변경은 됨":
      async (t) => {
        await t.open()
        for (const [id, n] of [
          ["pmfull", "5 / 5장"],
          ["pmover", "6 / 5장"],
        ]) {
          t.eq(
            await t.$(q(id, '[data-slot="photo-count"]')).textContent(),
            n,
            `${id} 장수`
          )
          t.eq(
            await t
              .$(q(id, '[data-slot="photo-upload"]'))
              .getAttribute("data-disabled"),
            "true",
            `${id} 올리기 막힘`
          )
          t.eq(
            await t.$(q(id, '[data-slot="photo-full"]')).textContent(),
            "이미지는 5장까지입니다. 하나를 삭제하면 더 업로드할 수 있습니다.",
            `${id} 이유`
          )
        }
        const chooser = t.page.waitForEvent("filechooser")
        await btn(t, "pmfull", 1, "변경").click()
        await (await chooser).setFiles([png("새.png")])
        await waitStatus(t, "pmfull", /이미지 1을 변경했습니다/)
        t.eq(
          await coverKey(t, "pmfull"),
          (await keys(t, "pmfull"))[0],
          "대표를 변경하면 새 사진이 대표"
        )
        t.eq(
          await t.$(q("pmfull", '[data-slot="photo-count"]')).textContent(),
          "5 / 5장",
          "제자리"
        )
        await t.page.waitForFunction(
          () =>
            document.activeElement?.getAttribute("aria-label") ===
            "이미지 1 변경"
        )
        t.eq(await focused(t), "이미지 1 변경", "포커스는 그 변경 버튼")
      },
    "UC-92-04 대표 지정 — 순서 그대로 · 배지만 셋째로": async (t) => {
      await t.open()
      const before = await keys(t, "pm")
      await btn(t, "pm", 3, "대표 지정").click()
      await waitStatus(t, "pm", /이미지 3을 대표로 지정했습니다/)
      t.eq(await keys(t, "pm"), before, "순서")
      t.eq(await coverKey(t, "pm"), before[2], "배지")
      t.eq(
        await t.page
          .locator(q("pm", '[data-photo-key="mc"] [data-action="first"]'))
          .count(),
        0,
        "대표인 항목에는 대표 지정이 없음"
      )
    },
    "UC-92-05 저장 중 두 번 — 요청 1 · 상태 글 · aria-busy": async (t) => {
      await t.open()
      await t.$("@pm-slow").click()
      const up = btn(t, "pm", 3, "위로")
      await up.click()
      t.eq(
        await t
          .$(q("pm", '[data-slot="photo-list"]'))
          .getAttribute("aria-busy"),
        "true",
        "aria-busy"
      )
      await btn(t, "pm", 4, "위로").click()
      t.eq(
        await status(t, "pm"),
        "이미지를 저장하는 중입니다. 끝난 뒤 다시 눌러 주십시오.",
        "상태 글"
      )
      t.eq(await out(t, "pm", "arrange"), "1", "요청 1")
    },
    "UC-92-06 둘째의 위로 → Enter — 첫째로 · 포커스는 같은 사진의 아래로 · 상태 글":
      async (t) => {
        await t.open()
        const before = await keys(t, "pm")
        await btn(t, "pm", 2, "위로").focus()
        await t.page.keyboard.press("Enter")
        await waitStatus(t, "pm", /이미지 2를 1번째로 이동했습니다/)
        t.eq(
          await keys(t, "pm"),
          [before[1], before[0], before[2], before[3]],
          "순서"
        )
        await t.page.waitForFunction(
          () =>
            document.activeElement?.getAttribute("aria-label") ===
            "이미지 1 아래로"
        )
        t.eq(await coverKey(t, "pm"), before[1], "배지가 사진을 따라감")
        await t.page.keyboard.press("Enter")
        await waitStatus(t, "pm", /이미지 1을 2번째로 이동했습니다/)
        await t.page.waitForFunction(
          () =>
            document.activeElement?.getAttribute("aria-label") ===
            "이미지 2 아래로"
        )
      },
    "UC-92-07 삭제 뒤 포커스 — 다음 항목의 삭제 · 그냥 닫으면 연 삭제 · 마지막 한 장은 올리기":
      async (t) => {
        await t.open()
        await btn(t, "pm", 2, "삭제").click()
        const dlg = t.page.getByRole("alertdialog")
        await dlg.waitFor()
        t.eq(
          await dlg
            .locator("button[aria-label], button")
            .filter({ hasText: "닫기" })
            .count(),
          1,
          "닫기 버튼"
        )
        await t.page.keyboard.press("Escape")
        t.eq(await dlg.isVisible(), true, "Esc로 닫히지 않음")
        await dlg.getByRole("button", { name: "닫기" }).click()
        await t.page.waitForFunction(
          () =>
            document.activeElement?.getAttribute("aria-label") ===
            "이미지 2 삭제"
        )
        await btn(t, "pm", 2, "삭제").click()
        await dlg.getByRole("button", { name: "삭제" }).click()
        await waitStatus(
          t,
          "pm",
          /이미지 2를 삭제했습니다\(총 3장\) · 대표는 이미지 1/
        )
        await t.page.waitForFunction(
          () =>
            document.activeElement?.getAttribute("aria-label") ===
            "이미지 2 삭제"
        )
        t.eq(await keys(t, "pm"), ["ma", "mc", "md"], "남은 항목")
        // 마지막 한 장
        await btn(t, "pmpng", 1, "삭제").click()
        await dlg.getByRole("button", { name: "삭제" }).click()
        await waitStatus(t, "pmpng", /이미지 1을 삭제했습니다\(총 0장\)/)
        await t.page.waitForFunction(
          () =>
            document.activeElement?.dataset.slot === "photo-upload" &&
            document.activeElement.closest('[data-testid="pmpng"]')
        )
      },
    "UC-92-08 대표를 삭제 — 확인 다이얼로그에 한 줄 · 남은 첫 장이 대표 · 연 다이얼로그 · 실패 항목 · 알림 axe":
      async (t) => {
        /** 모션이 끝난 뒤 */
        const still = () =>
          t.page.waitForFunction(
            () =>
              !document.querySelector("[data-entering], [data-exiting]") &&
              document.getAnimations().every((a) => a.playState !== "running")
          )
        for (const mode of ["light", "dark"]) {
          await t.open({ mode })
          await btn(t, "pm", 2, "삭제").click()
          const dlg = t.page.getByRole("alertdialog")
          await dlg.waitFor()
          await still()
          t.ok(
            (await dlg.textContent()).includes(
              "이미지 2를 삭제하시겠습니까?삭제한 이미지는 복구할 수 없습니다. 대표 이미지가 이미지 1로 변경됩니다."
            ),
            `확인 다이얼로그 ${await dlg.textContent()}`
          )
          t.eq(await axe(t.page), "", `${mode} 연 확인 다이얼로그 axe`)
          await dlg.getByRole("button", { name: "삭제" }).click()
          await waitStatus(t, "pm", /삭제했습니다/)
          t.eq(await coverKey(t, "pm"), "ma", "남은 첫 장이 대표")
          // 상태 글 · 실패 줄 · 충돌 알림이 뜬 화면
          await t.$("@pm-conflict").click()
          await btn(t, "pm", 2, "위로").click()
          await t.$(q("pm", '[data-kind="conflict"]')).waitFor()
          await add(t, "pm", [heic])
          await t.$(q("pm", '[data-photo-pending="failed"]')).waitFor()
          await still()
          // 문서 끝의 react-aria 알림 영역(role="log" 안 빈 img)는 이 컴포넌트 것이 아니라 영역만 본다
          t.eq(
            await axe(t.page, '[data-testid="pm"]'),
            "",
            `${mode} 실패 항목 · 알림 axe`
          )
        }
      },
    "UC-92-09 충돌 — 영역 알림 + 새로고침 · 목록은 새로 받은 것 · 끝나면 포커스는 제목":
      async (t) => {
        await t.open()
        const before = await keys(t, "pm")
        await t.$("@pm-conflict").click()
        await btn(t, "pm", 2, "위로").click()
        const alert = t.$(q("pm", '[data-kind="conflict"]'))
        await alert.waitFor()
        t.eq(await alert.getAttribute("role"), "alert", "알림")
        t.eq(await keys(t, "pm"), before, "조용히 덮어쓰지 않음")
        await alert.getByRole("button", { name: "새로고침" }).click()
        await waitStatus(t, "pm", /이미지 목록을 새로고침했습니다/)
        t.eq(await keys(t, "pm"), [...before].reverse(), "새로 받은 목록")
        t.eq(
          await t.page.locator(q("pm", '[data-kind="conflict"]')).count(),
          0,
          "알림 걷힘"
        )
        await t.page.waitForFunction(() =>
          document.activeElement?.classList.contains("kui-panel-title")
        )
      },
    "UC-92-10 끊김 — 이미 붙은 항목을 제거하고 「… 이미 저장되었습니다」 · 저장 안 된 것은 다시 업로드":
      async (t) => {
        await t.open()
        await t.$("@pm2-unsure-landed").click()
        await add(t, "pm2", [png("붙음.png")])
        await waitStatus(
          t,
          "pm2",
          /연결이 끊긴 동안 이미지 1장이 이미 저장되었습니다\(총 3장\)/
        )
        t.eq(
          await t.page.locator(q("pm2", "[data-photo-pending]")).count(),
          0,
          "붙은 항목 걷힘"
        )
        t.eq((await keys(t, "pm2")).length, 3, "두 장 되지 않음")
        await t.$("@pm2-unsure-lost").click()
        await add(t, "pm2", [png("안붙음.png")])
        await t.page.waitForFunction(() =>
          document.querySelector(
            '[data-testid="pm2"] [data-photo-pending="failed"] [data-action="retry"]'
          )
        )
        t.eq((await keys(t, "pm2")).length, 3, "그대로")
        await t.page
          .getByRole("button", { name: "안붙음.png 다시 업로드" })
          .click()
        await waitStatus(t, "pm2", /이미지 4를 업로드했습니다\(총 4장\)/)
      },
    "UC-92-11 오프라인에서 누름 → 온라인이 되면 새로 받고 다시 업로드": async (
      t,
      { ctx }
    ) => {
      await t.open()
      // 웹킷의 오프라인 흉내는 로컬 blob 그림 읽기까지 막는다 — 웹킷은 navigator.onLine과 사건으로 흉내
      const offline = (on) =>
        t.engine === "webkit"
          ? t.page.evaluate((on) => {
              Object.defineProperty(navigator, "onLine", {
                configurable: true,
                get: () => !on,
              })
              window.dispatchEvent(new Event(on ? "offline" : "online"))
            }, on)
          : ctx.setOffline(on)
      await offline(true)
      await add(t, "pm2", [png("오프.png")])
      const row = t.$(q("pm2", '[data-photo-pending="failed"]'))
      await row.waitFor()
      const why = await row.textContent()
      t.ok(why.includes("연결이 끊겼습니다"), `이유 ${why}`)
      t.eq(
        await row.locator('[data-action="retry"]').count(),
        0,
        "온라인 전에는 다시 없음"
      )
      await offline(false)
      await row.locator('[data-action="retry"]').waitFor({ timeout: WAIT_MS })
    },
    "UC-92-12 이름 — 버튼에 순번 · 사진 글 · 상태 글은 한 곳": async (t) => {
      await t.open()
      t.eq(await btn(t, "pm", 3, "위로").count(), 1, "「이미지 3 위로」")
      t.eq(
        await t.$(q("pm", '[data-photo-key="md"] img')).getAttribute("alt"),
        "이중골 택배 박스 A-12 이미지 4",
        "사진 글"
      )
      t.eq(
        await t.page.locator(q("pm", '[role="status"]')).count(),
        1,
        "status 하나"
      )
      t.eq(
        await t
          .$(q("pm", '[data-slot="photo-list"]'))
          .getAttribute("aria-label"),
        "이중골 택배 박스 A-12 이미지",
        "목록 이름"
      )
      t.eq(
        await t.$("@pm").getAttribute("aria-labelledby"),
        await t.$(q("pm", ".kui-panel-title")).getAttribute("id"),
        "영역 이름"
      )
    },
    "UC-92-13 상태 글이 떠도 목록 y 같음(1280 · 부모 480 이하) · 버튼 x 같음 · 깨진 사진은 깨진 그림 24":
      async (t) => {
        for (const w of [1280, 400]) {
          await t.page.setViewportSize({ width: w, height: 900 })
          await t.open()
          const y0 = (await t.rect(q("pm", '[data-slot="photo-list"]'))).y
          await btn(t, "pm", 4, "대표 지정").click()
          await waitStatus(t, "pm", /대표로 지정했습니다/)
          t.eq(
            (await t.rect(q("pm", '[data-slot="photo-list"]'))).y,
            y0,
            `${w} 목록 y`
          )
          if (w === 1280) {
            for (const a of ["up", "down", "first", "replace", "remove"]) {
              const xs = await t.page
                .locator(q("pm", `[data-photo-key] [data-action="${a}"]`))
                .evaluateAll((els) =>
                  els.map((el) => el.getBoundingClientRect().x)
                )
              t.eq(new Set(xs).size, 1, `${a} x ${xs}`)
            }
          }
        }
        const broken = t.$(q("pm", '[data-photo-key="mc"] .kui-photo-broken'))
        await broken.waitFor()
        t.eq(await broken.getAttribute("role"), "img", "역할")
        t.eq(
          await broken.getAttribute("aria-label"),
          "이중골 택배 박스 A-12 이미지 3 — 불러오지 못했습니다",
          "이름"
        )
        const b = await broken.boundingBox()
        t.eq([b.width, b.height], [24, 24], "24")
        t.eq(await btn(t, "pm", 3, "위로").isEnabled(), true, "버튼은 눌림")
      },
    "UC-92-14 · 05 40-24 업로드 중 떠나면 브라우저 경고": async (t) => {
      await t.open()
      await t.$("@pm0-slow").click()
      await add(t, "pm0", [png()])
      await t.$(q("pm0", '[data-photo-pending="uploading"]')).waitFor()
      // 떠나기는 새로고침으로 검사한다(61 「새로고침 — 바뀐 때만 브라우저 경고」와 같은 길). page.close({ runBeforeUnload })는
      // 리눅스 웹킷에서 경고 없이 닫히는 때가 있다(맥 Docker 리눅스 웹킷 16번 중 5번 · 새로고침 16번 중 0번 — 2026-12-03 리눅스 기계 6)
      const seen = []
      t.page.on("dialog", (d) => {
        seen.push(d.type())
        void d.accept()
      })
      await t.page.reload()
      t.eq(seen, ["beforeunload"], "경고")
    },
    "UC-92-14 동작 줄이기 — 도는 그림이 멈춰 보임": Object.assign(
      async (t) => {
        await t.open()
        await t.$("@pm0-slow").click()
        await add(t, "pm0", [png()])
        const spin = t.$(q("pm0", ".kui-photo-spin"))
        await spin.waitFor()
        const d = await spin.evaluate((el) =>
          parseFloat(getComputedStyle(el).animationDuration)
        )
        t.ok(d < 0.02, `애니메이션 ${d}`)
      },
      { context: { reducedMotion: "reduce" } }
    ),
    "05 40-23 형식 글은 acceptLabel · 업로드 실패 · 충돌(업로드)": async (
      t
    ) => {
      await t.open()
      await add(t, "pmpng", [jpg()])
      await t.$(q("pmpng", '[data-photo-pending="failed"]')).waitFor()
      t.eq(
        await t.$(q("pmpng", ".kui-photo-why")).textContent(),
        "업로드할 수 없는 형식입니다 — PNG로 업로드해 주십시오.",
        "형식 글"
      )
      await t.$("@pmpng-problem").click()
      await add(t, "pmpng", [png("큰.png")])
      await t.page.waitForFunction(() =>
        [
          ...document.querySelectorAll('[data-testid="pmpng"] .kui-photo-why'),
        ].some((e) => e.textContent.includes("파일이 너무 큽니다"))
      )
      t.eq(
        await t.page
          .getByRole("button", { name: "큰.png 다시 업로드" })
          .count(),
        0,
        "canRetry false"
      )
      await t.$("@pmpng-conflict").click()
      await add(t, "pmpng", [png("충돌.png")])
      await t.$(q("pmpng", '[data-kind="conflict"]')).waitFor()
      t.eq(
        await t.page
          .locator(q("pmpng", '[data-photo-pending="uploading"]'))
          .count(),
        0,
        "항목 대신 알림"
      )
    },
    "크기 — 사진 영역 64 · 항목 위아래 12 · 항목 버튼 c-h · 좌우 c-px-sm · 글 --c-fs · 아이콘 글 크기 · 아이콘↔글 4 · 버튼 사이 8 · 빈 영역 같은 너비 · 대표 배지 필 accent-soft 600(W2 판정 6)":
      async (t) => {
        for (const d of ["compact", "regular", "roomy"]) {
          await t.open({ density: d })
          const v = (n) =>
            t
              .$("@pm")
              .evaluate(
                (el, n) => getComputedStyle(el).getPropertyValue(n).trim(),
                n
              )
          const box = await t.rect(
            q("pm", '[data-photo-key="ma"] .kui-photo-box')
          )
          t.eq([box.w, box.h], [64, 64], `${d} 사진 영역`)
          const b = q("pm", '[data-photo-key="mb"] [data-action="replace"]')
          t.eq(
            `${(await t.rect(b)).h}px`,
            await v("--kui-c-h"),
            `${d} 버튼 높이`
          )
          t.eq(
            await t.css(b, "padding-left"),
            await v("--kui-c-px-sm"),
            `${d} 좌우`
          )
          t.eq(await t.css(b, "font-size"), await v("--kui-c-fs"), `${d} 글`)
          t.eq(
            await t.css(b, "line-height"),
            await v("--kui-c-lh"),
            `${d} 줄 높이`
          )
          // 아이콘 = 글 크기 · 아이콘 그림 끝 → 글 4 · 버튼 사이 8
          const [ic, lab, next] = await t.$(b).evaluate((el) => {
            const r = (x) => x.getBoundingClientRect().toJSON()
            const range = document.createRange()
            range.selectNodeContents(el.querySelector(".kui-label") ?? el)
            return [
              r(el.querySelector(".kui-button-icon svg")),
              range.getBoundingClientRect().toJSON(),
              r(el.nextElementSibling),
            ]
          })
          const fs = parseFloat(await v("--kui-c-fs"))
          t.eq([ic.width, ic.height], [fs, fs], `${d} 아이콘 크기`)
          t.near(lab.left - ic.right, 4, 0.5, `${d} 아이콘↔글`)
          const br = await t.rect(b)
          t.near(next.left - br.right, 8, 0.5, `${d} 버튼 사이`)
          const row = await t
            .$(q("pm", '[data-photo-key="mb"]'))
            .evaluate((el) => [
              getComputedStyle(el).paddingTop,
              getComputedStyle(el).paddingBottom,
            ])
          const k = parseFloat(await v("--kui-k"))
          const pad = `${Math.max(12, k)}px`
          t.eq(row, [pad, pad], `${d} 항목 위아래`)
          const gap = await t.rect(
            q("pm", '[data-photo-key="ma"] .kui-photo-gap')
          )
          const up = await t.rect(
            q("pm", '[data-photo-key="mb"] [data-action="up"]')
          )
          t.eq(gap.w, up.w, `${d} 빈 영역 너비`)
          const cover = q("pm", '[data-slot="photo-cover"]')
          t.eq(
            await t.css(cover, "background-color"),
            await t.token("@pm", "accent-soft"),
            "배지 바탕 accent-soft"
          )
          t.eq(
            await t.css(cover, "color"),
            await t.token("@pm", "accent-soft-foreground"),
            "배지 글 accent-soft-foreground"
          )
          t.eq(
            [
              await t.css(cover, "border-top-left-radius"),
              await t.css(cover, "font-weight"),
            ],
            ["9999px", "600"],
            "배지 필 · 600"
          )
          t.eq(
            await t.css(
              q("pm", '[data-photo-key="mb"] [data-action="remove"]'),
              "color"
            ),
            await t.token("@pm", "danger"),
            "삭제 글 danger"
          )
        }
      },
    "대표 배지 글 대비 4.5 — 네 테마(W2 판정 6 — 11A 예외)": async (t) => {
      const lum = (c) => {
        const [r, g, b] = c
          .match(/[\d.]+/g)
          .slice(0, 3)
          .map((x) => Number(x) / 255)
          .map((u) => (u <= 0.04045 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4))
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
      }
      for (const theme of ["web", "admin"])
        for (const mode of ["light", "dark"]) {
          await t.open({ theme, mode })
          const cover = q("pm", '[data-slot="photo-cover"]')
          const [a, b] = [
            lum(await t.css(cover, "color")),
            lum(await t.css(cover, "background-color")),
          ].sort((x, y) => y - x)
          const c = (a + 0.05) / (b + 0.05)
          t.ok(c >= 4.5, `${theme} ${mode} 대비 ${c.toFixed(2)}`)
        }
    },
  },
}
