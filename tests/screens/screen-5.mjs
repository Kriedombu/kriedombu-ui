// 화면5 · 5r 설정 — 명세 70 화면5(테스트: 한 섹션을 열어도 옆 카드의 높이와 위치 그대로) · UC-화면5-01-13 · 05 40-12-14 · 60·70-28
import {
  addressCheck,
  atParent,
  begin,
  checkWidth,
  destinationCheck,
  fieldWidth,
  hydrated,
  stateTests,
  until,
} from "./_lib.mjs"

const COLS = '[data-testid="sections"]'
const sec = (id) => `[data-testid="sec-${id}"]`
const box = (t, sel) => t.page.locator(sel).first().boundingBox()
const edit = (t, id) => t.page.locator(`${sec(id)} [data-slot="section-edit"]`)
const saveBtn = (t, id) =>
  t.page.locator(`${sec(id)} [data-slot="section-save"]`)

export default {
  slug: "screen-5",
  path: "/screens/admin/settings",
  tests: {
    ...stateTests(),
    "W2 판정 5-1 필드 너비 — 담당자 이름 · 연락처 1/2(한 줄) · 회사 상호 · 사업자등록번호 1/2(한 줄 — 1/4는 섹션 카드 안 107에 「123-45-67890」이 넘침) · 비밀번호 1/1 · 주소 1/1(필드 슬롯이 400 아래면 1/1 · 20 0-1)":
      async (t) => {
        await begin(t)
        for (const w of [1280, 360]) {
          await t.page.setViewportSize({ width: w, height: 900 })
          for (const [id, fields] of [
            [
              "manager",
              [
                ["이름", "half"],
                ["연락처", "half"],
              ],
            ],
            [
              "company",
              [
                ["상호", "half"],
                ["사업자등록번호", "half"],
              ],
            ],
            [
              "password",
              [
                ["지금 비밀번호", "full"],
                ["새 비밀번호", "full"],
              ],
            ],
          ]) {
            await t.open()
            await hydrated(t, `${sec(id)} [data-slot="section-edit"]`)
            await edit(t, id).click()
            await t.page.locator(`${sec(id)} form`).waitFor()
            const got = []
            for (const [label, want] of fields) {
              const f = await fieldWidth(t, `${sec(id)} form`, label)
              checkWidth(t, f, want, `${w} ${id} ${label}`)
              got.push(f)
            }
            if (id !== "password")
              t.eq(
                Math.abs(got[1].top - got[0].top) < 0.5,
                got[0].slot >= 400,
                `${w} ${id} 두 필드 ${got[0].slot >= 400 ? "한 줄" : "세로(400 아래)"}`
              )
          }
        }
      },
    "UC-화면5-01 부모 759 · 760 — 759 한 열, 760부터 카드 두 열 · 사이 --card-p · 위 맞춤":
      async (t) => {
        await begin(t)
        await t.open()
        await atParent(t, COLS, 760)
        const [a, b] = [
          await box(t, sec("manager")),
          await box(t, sec("company")),
        ]
        t.near(a.y, b.y, 1, "두 열 위 맞춤")
        t.near(b.x - (a.x + a.width), 12, 1, "사이 12(촘촘 --card-p)")
        await atParent(t, COLS, 759)
        t.ok(
          (await box(t, sec("company"))).y > (await box(t, sec("manager"))).y,
          "한 열"
        )
      },
    "UC-화면5-02 · 70 테스트 담당자 「수정」 — 그 카드만 높이가 바뀌고(필드 둘이 한 줄이면 줄어듦 · W2 판정 5-1) 옆 카드의 높이와 위치 그대로 · 나머지 「수정」 잠김":
      async (t) => {
        await begin(t)
        await t.open()
        await hydrated(t, `${sec("manager")} [data-slot="section-edit"]`)
        const before = await box(t, sec("company"))
        const m0 = await box(t, sec("manager"))
        await edit(t, "manager").click()
        await t.page.locator(`${sec("manager")} form`).waitFor()
        t.ok(
          Math.abs((await box(t, sec("manager"))).height - m0.height) > 0.5,
          "그 카드 높이가 바뀜(보기 → 폼)"
        )
        t.eq(await box(t, sec("company")), before, "옆 카드 그대로")
        t.ok(await edit(t, "company").isDisabled(), "잠김")
      },
    "UC-화면5-03 비밀번호 — 처음엔 가린 값 한 줄, 「수정」을 누르면 필드 · 「수정」 높이 28(촘촘)":
      async (t) => {
        await begin(t)
        await t.open()
        t.eq(
          await t.page.locator(`${sec("password")} input`).count(),
          0,
          "필드 없음"
        )
        t.eq(
          await t.page.locator(`${sec("password")} .kui-hidden-value`).count(),
          1,
          "가린 값"
        )
        t.near((await edit(t, "password").boundingBox()).height, 28, 0.5, "28")
        await hydrated(t, `${sec("password")} [data-slot="section-edit"]`)
        await edit(t, "password").click()
        t.eq(
          await t.page
            .locator(`${sec("password")} input[type="password"]`)
            .count(),
          2,
          "필드 둘"
        )
      },
    "UC-화면5-04 빈(전화 없음) — 「—」 · 읽는 글 「값 없음」": async (t) => {
      await begin(t)
      await t.open({ state: "empty" })
      const v = await t.$(sec("manager")).textContent()
      t.ok(v.includes("—") && v.includes("값 없음"), v)
    },
    "UC-화면5-05 · 06 저장 — 너비 그대로 · 두 번 눌러도 토스트 하나 · 보기 형태 · 포커스는 그 「수정」":
      async (t) => {
        await begin(t)
        await t.open()
        await hydrated(t, `${sec("manager")} [data-slot="section-edit"]`)
        await edit(t, "manager").click()
        await t.page
          .locator(`${sec("manager")} input[name="name"]`)
          .fill("김하나")
        const w = (await saveBtn(t, "manager").boundingBox()).width
        await saveBtn(t, "manager").evaluate((b) => {
          b.click()
          b.click()
        })
        t.near(
          (await saveBtn(t, "manager").boundingBox()).width,
          w,
          0.5,
          "너비 그대로"
        )
        await t.page
          .locator('[data-slot="toast"]', {
            hasText: "담당자 정보를 저장했습니다",
          })
          .first()
          .waitFor()
        await t.page
          .locator(`${sec("manager")} form`)
          .waitFor({ state: "detached" })
        t.eq(
          await t.page
            .locator('[data-slot="toast"]', {
              hasText: "담당자 정보를 저장했습니다",
            })
            .count(),
          1,
          "토스트 하나"
        )
        await until(
          t,
          () =>
            document.activeElement?.closest('[data-testid="sec-manager"]') &&
            document.activeElement.dataset.slot === "section-edit"
        )
      },
    "UC-화면5-07 거절 — 섹션 안 알림 · 값 그대로 · 글은 「저장」 그대로":
      async (t) => {
        await begin(t)
        await t.open({ state: "reject" })
        await t.page.locator(`${sec("company")} [role="alert"]`).waitFor()
        t.ok(
          (
            await t.$(`${sec("company")} [role="alert"]`).textContent()
          ).includes("정산 기간"),
          "섹션 안"
        )
        t.eq(
          (await saveBtn(t, "company").textContent()).trim(),
          "저장",
          "글 그대로"
        )
        t.eq(
          await t.page
            .locator(`${sec("company")} input[name="bizNo"]`)
            .inputValue(),
          "123-45-67890",
          "값 그대로"
        )
      },
    "UC-화면5-08 오류 — 첫 오류 필드에 포커스": async (t) => {
      await begin(t)
      await t.open()
      await hydrated(t, `${sec("manager")} [data-slot="section-edit"]`)
      await edit(t, "manager").click()
      await t.page.locator(`${sec("manager")} input[name="name"]`).fill("")
      await t.page.locator(`${sec("manager")} input[name="phone"]`).fill("12")
      await saveBtn(t, "manager").click()
      await until(
        t,
        () => document.activeElement?.getAttribute("name") === "name"
      )
    },
    "UC-화면5-11 고치는 중 다른 화면으로 — 이탈 확인": async (t) => {
      await begin(t)
      await t.open()
      await hydrated(t, `${sec("manager")} [data-slot="section-edit"]`)
      await edit(t, "manager").click()
      await t.page
        .locator(`${sec("manager")} input[name="name"]`)
        .fill("바꾼 이름")
      await t.page
        .locator('[data-slot="side-nav"] a', { hasText: "보고" })
        .click()
      await t.page.locator('[data-leave="screen"]').first().waitFor()
      t.ok(t.page.url().includes("/settings"), "머무름")
    },
    "UC-화면5-13 · 05 60·70-28 알림 스위치 — 바로 저장 · 실패하면 되돌림 + 토스트 · 섹션과 상관없이 눌림":
      async (t) => {
        await begin(t)
        await t.open()
        const sw = t.page.locator('[data-testid="notify-ad"] input')
        await hydrated(t, '[data-testid="notify-ad"] input')
        await edit(t, "manager").click()
        // 섹션이 열리며 첫 필드에 포커스가 간다 — 파이어폭스는 그 스크롤을 다음 프레임에 해, 위치를 측정한 뒤 옮겨 간 스위치를 헛누를 수 있다. 멈춘 뒤 누른다
        await t.still('[data-testid="notify-ad"]', { frames: 3 })
        await t.$('[data-testid="notify-ad"] label').click()
        await t.page
          .locator('[data-slot="toast"]', {
            hasText: "알림 설정을 변경했습니다",
          })
          .first()
          .waitFor()
        t.ok(await sw.isChecked(), "켜짐")
        await t.open({ state: "reject" })
        await hydrated(t, '[data-testid="notify-ad"] input')
        // 강제 거절은 하이드레이션 후 회사 섹션을 한 번 내고 섹션 안 알림을 그린다(05 강제 결과 보이기) — 그만큼 아래 스위치가 내려간다. 다 그린 뒤 멈춘 다음 누른다
        await t.page.locator(`${sec("company")} [role="alert"]`).waitFor()
        await t.still('[data-testid="notify-ad"]', { frames: 3 })
        const before = await sw.isChecked()
        await t.$('[data-testid="notify-ad"] label').click()
        await t.page
          .locator('[data-slot="toast"]', { hasText: "변경하지 못했습니다" })
          .first()
          .waitFor()
        // 누르기 전 값으로 되돌아감(데모 값은 정적 — 앞에서 켠 값은 화면을 다시 열면 처음 값)
        await until(
          t,
          (b) =>
            document.querySelector('[data-testid="notify-ad"] input')
              .checked === b,
          before
        )
      },
    "UC-화면5-09 권한 없음(보기 전용) — 고칠 수 없음 · 많음은 카드가 아래로 이어짐":
      async (t) => {
        await begin(t, { user: "viewer" })
        await t.open()
        t.eq(
          await t.page.locator('[data-slot="section-edit"]').count(),
          0,
          "「수정」 없음"
        )
        await begin(t, { user: "admin" })
        await t.open({ state: "many" })
        t.eq(
          await t.page.locator('[data-slot="editable-section"]').count(),
          9,
          "섹션 아홉"
        )
      },
    "주소 대조(실행) — 링크가 모두 열림": (t) => addressCheck(t),
    "같은 목적지 표(C-027) — 링크마다 이름": (t) => destinationCheck(t),
  },
}
