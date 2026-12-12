// 스크린 리더 대본 테스트 설정(D17) — 맥 VoiceOver는 WebKit, Windows NVDA는 Chromium(Guidepup NVDA는 Chromium · Firefox만)
// withGuidepup: 테스트를 하나씩 차례로 · 브라우저를 화면에 띄움(스크린 리더는 실제 창을 읽는다). 도는 동안 키보드 · 마우스를 건드리지 않는다
// 서버: 일반 빌드(.next — scripts/sr-run.mjs가 먼저 빌드)를 next start로 띄우고 테스트가 끝나면 끈다
import { devices } from "@playwright/test"
import { withGuidepup } from "@guidepup/playwright"

const PORT = Number(process.env.SR_PORT ?? 3917)
const WIN = process.platform === "win32"

export default withGuidepup({
  testDir: ".",
  testMatch: "*.spec.mjs",
  reporter: [["list"]],
  // 페이지 하나(스크린 리더 시작 · 들어가기 · 끝까지 훑기)의 상한 — 넘으면 그 페이지 이름으로 실패.
  // VoiceOver 한 걸음 약 0.47초(맥 전체 기록 14,172걸음 · 6,647초) — 상한 3000걸음이 약 24분이라 30분
  timeout: 30 * 60 * 1000,
  retries: 0,
  reportSlowTests: null,
  outputDir: `../../.sr-out/results`,
  use: { baseURL: `http://127.0.0.1:${PORT}` },
  projects: [
    WIN
      ? { name: "chromium", use: { ...devices["Desktop Chrome"] } }
      : { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: {
    command: `pnpm exec next start -p ${PORT}`,
    url: `http://127.0.0.1:${PORT}/parts/button`,
    reuseExistingServer: false,
    // 서버는 레포 루트에서 — webServer의 기본 위치는 이 설정 파일 폴더(tests/sr)라 .next를 못 찾는다
    cwd: "../..",
    timeout: 120_000,
  },
})
