// 화면 용어 검사 — 화면 문구(app · components · lib의 문자열 · JSX 글)에 옛 용어가 다시 들어오지 않는가(docs/backlog.md 72 · 73)
//   사용자 판정 2026-10-31: 「만든 때 · 고친 때」 같은 지어낸 말 대신 일반적인 웹 서비스 용어(국내 쇼핑몰 · 예약 · 신청 사이트에서 흔한 말).
//   어드민(editable-landing-admin scripts/check-terms.mjs)과 같은 꼴 · 옛 말 → 쓸 말을 아래 표 한 곳에 둔다
//   주석은 보지 않는다(코드 설명은 그대로 둬도 된다). 한국어는 문자열 · JSX 글에만 있으므로 주석을 뺀 줄 전체를 본다
// 문구 한 곳 · 합니다체(이월 C-039 「화면 글은 레포마다 문구 파일 한 곳 · 문체는 합니다체 — 문구 검사 동반」 · W1-첫일 3절 9 「부품 파일에 한국어 0」)
//   ② 컴포넌트 파일(components/ — 문구 components/copy와 개발 도구 — 테마 만들기 components/theme · 컴포지션 린트 components/lint · 렌더 검사 components/testing(메시지는 앱 개발자에게 가는 글 · D10 ②) — 는 뺌)의 주석 밖 한글은 개발자 알림 꼴만 —
//      그 줄의 글이 「kriedombu-ui」 · 「이름:」 · 「${이름}:」으로 시작하거나(throw · console의 글) 한글 범위를 재는 정규식. UI 문구(JSX 글 · aria-label 등)는 0
//   ③ 문구 파일(components/copy/ko.ts · lib/screens/copy.ts · lib/screens/screen-copy.ts)에 해요체 끝맺음 0(「~해 주세요」 · 「~하세요」 같은 청하는 꼴은 씀 — 규칙 4.13)
import { execFileSync } from "node:child_process"
import { readdirSync, readFileSync, statSync } from "node:fs"
import path from "node:path"

import { devTexts, lineOf } from "./lib/dev-text.mjs"
import { PKG_DOCS } from "./lib/docs.mjs"
import { BLOCK, DEV_ONLY, RECORD_NO } from "./lib/term-map.mjs"
import {
  scanRepo,
  TERMS_OFF,
  TERMS_OFF_FILES,
  TERMS_ON,
} from "./terms-rewrite.mjs"
import { relPath } from "../bin/platform.mjs"

const root = path.resolve(import.meta.dirname, "..")

/** [옛 말(정규식), 쓸 말] */
const TERMS = [
  [
    /거르기|걸린 조건|조건 풀기|모두 풀기/,
    "필터 · 적용된 필터 · 필터 해제 · 필터 초기화",
  ],
  [/(^|[\s\d"'`(}>])쪽/, "페이지"],
  [/고르기|고르세요|골라 주세요|고를 수|고른 파일/, "선택"],
  [/바꾸기/, "변경 · 전환"],
  [/빼기/, "삭제"],
  [/올릴 수|올리지 않/, "업로드"],
  [/(?<!검색어 )지우기|지웠|지울까|지우지/, "삭제"],
  [/되돌리기/, "실행 취소"],
  [/새로 고[치쳐친침]/, "새로고침"],
  [/다시 해 (주세요|보세요)/, "다시 시도해 주세요"],
  [/끝남|끝나는 날/, "종료 · 종료 임박 · 종료일"],
  [/넣으세요/, "입력하세요"],
  [/처음으로/, "홈으로"],
  [/바닥글 메뉴/, "하단 메뉴"],
  [/사진 자리/, "이미지 준비 중"],
  [/넘김 줄/, "슬라이드"],
  [/항목 찾기|으로 찾기/, "항목 목록 · 검색"],
  [/그대로 두기/, "닫기"],
  [/만든 때|고친 때|받은 때/, "등록일 · 수정일 · 접수일시"],
  [/저절로/, "자동"],
  [/랜딩/, "홈페이지(고객 화면에 내부 용어를 쓰지 않는다)"],
]

const files = []
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name)
    if (statSync(p).isDirectory()) walk(p)
    else if (/\.(ts|tsx|mjs)$/.test(name) && !name.endsWith(".d.ts"))
      files.push(p)
  }
}
for (const d of ["app", "components", "lib"]) walk(path.join(root, d))
// 앱 개발자가 읽는 쓰는 규칙 문서도 같은 말을 쓴다(W1-첫일 3절 10 · docs/규칙.md 4.13). 문서는 코드가 아니라 줄 전체를 본다(HTML 주석만 뺀다)
const DOCS = ["docs/규칙.md"]
for (const d of DOCS) files.push(path.join(root, d))

const failures = []
for (const file of files) {
  const isDoc = file.endsWith(".md")
  readFileSync(file, "utf8")
    .split("\n")
    .forEach((line, i) => {
      const t = line.trim()
      if (!isDoc && /^(\/\/|\*|\/\*|\{\/\*)/.test(t)) return
      const code = isDoc
        ? line.replace(/<!--.*?-->/g, "")
        : line
            .replace(/\{?\/\*.*?\*\/\}?/g, "") // 줄 안 주석 · JSX 주석
            .replace(/(^|[^:])\/\/.*$/, "$1") // 줄 끝 주석(주소의 // 는 남긴다)
      for (const [old, use] of TERMS)
        if (old.test(code))
          failures.push(
            `${relPath(root, file)}:${i + 1} 「${code.trim().slice(0, 60)}」 — ${use}`
          )
    })
}

// 주석을 뺀 줄(블록 주석은 줄 수를 지킨다)
const codeLines = (src) =>
  src
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
    .split("\n")
    .map((l) =>
      l.replace(/\{\/\*.*?\*\/\}/g, "").replace(/(^|[^:"'`])\/\/.*$/, "$1")
    )
// ② 컴포넌트 파일의 UI 문구
const DEV = /["'`](kriedombu-ui\b|\$\{\w+\}:|[A-Za-z]\w*:)/
const HANGUL_RE = /\/[^/\n]*\[[^\]]*[ㄱ-힣][^\]]*\][^/\n]*\//
let partFiles = 0
for (const file of files) {
  const rel = relPath(root, file)
  if (
    !rel.startsWith("components/") ||
    /^components\/(copy|theme|lint|testing)\//.test(rel)
  )
    continue
  partFiles++
  codeLines(readFileSync(file, "utf8")).forEach((line, i) => {
    if (!/[가-힣]/.test(line) || DEV.test(line) || HANGUL_RE.test(line)) return
    failures.push(
      `${rel}:${i + 1} 「${line.trim().slice(0, 60)}」 — 컴포넌트의 UI 문구는 components/copy/ko.ts 한 곳(C-039)`
    )
  })
}
// ③ 문구 파일의 해요체
const COPY_FILES = [
  "components/copy/ko.ts",
  "lib/screens/copy.ts",
  "lib/screens/screen-copy.ts",
]
const HAEYO =
  /(해요|돼요|되요|어요|아요|여요|예요|에요|네요|군요|래요|게요|까요|나요|죠|지요|걸요)(?=[\s.!?」』"'`,)]|$)/
for (const rel of COPY_FILES)
  codeLines(readFileSync(path.join(root, rel), "utf8")).forEach((line, i) => {
    const m = line.match(HAEYO)
    if (m)
      failures.push(
        `${rel}:${i + 1} 「${line.trim().slice(0, 60)}」 — 해요체 「${m[1]}」 → 합니다체(C-039 · 규칙 4.13)`
      )
  })

// ④ 개발자 글(가이드 · README · 컴포넌트 목록 · 컴포넌트 페이지 사용법 · 데모 섹션 제목 · 설명)의 완역 용어(결정 112 · docs/용어-개발자글.md)
//    자리는 scripts/lib/dev-text.mjs가 뽑는다 — README는 코드 울타리 · 인라인 코드 밖, .ts(x)는 주석 밖 글(데모는 <Section> title · note,
//    _registry는 title). 화면 문구 파일(components/copy · lib/screens)과 데모 안의 흉내 낸 앱 글은 보지 않는다. 「」 안 인용은 뺀다.
//    뜻이 하나인 옛 말만 — 칸 · 줄 · 자리 · 판 · 묶음처럼 뜻이 여럿인 말은 문장마다 사람이 본다. 표는 scripts/lib/term-map.mjs DEV_ONLY(결정 200)
const devPieces = devTexts(root)
const devFiles = new Set(devPieces.map((p) => p.file))
for (const p of devPieces) {
  const text = p.text.replace(/「[^」]*」/g, "「」").replace(/\s+/g, " ")
  for (const [old, use] of DEV_ONLY)
    if (typeof old === "string" ? text.includes(old) : old.test(text))
      failures.push(
        `${p.file}:${lineOf(p.src, p.start)} 「${text.trim().slice(0, 60)}」 — 개발자 글 ${use}(결정 112 · 200)`
      )
}

// ⑤ 용어 표(scripts/lib/term-map.mjs FIXED)의 옛 말이 레포에 다시 들어오지 않았나(결정 200) — 바꾸기 도구와 같은 셈을 부른다
const scan = scanRepo()
if (scan.count || scan.renames.length) {
  for (const l of scan.lines.slice(0, 20))
    failures.push(
      `${l.at} 「${l.old.slice(0, 60)}」 → 「${l.new.slice(0, 60)}」 — 업계 용어(결정 200)`
    )
  for (const [a, b] of scan.renames.slice(0, 20))
    failures.push(`${a} → ${b} — 파일 이름도 업계 용어(결정 200)`)
  failures.push(
    `용어 표의 옛 말 ${scan.count}곳 · 이름 ${scan.renames.length}개 — node scripts/terms-rewrite.mjs --write 로 고친 뒤 다시 검사합니다`
  )
}

// 패키지로 나가는 글 — 코드 주석도 dist(.js · .d.ts)에 남는다
const tracked = execFileSync(
  "git",
  ["-c", "core.quotepath=false", "ls-files"],
  {
    cwd: root,
    encoding: "utf8",
  }
)
  .trim()
  .split("\n")
  .filter((f) => /\.(md|json|mjs|cjs|js|jsx|ts|tsx|css)$/.test(f))
const exists = (f) => {
  try {
    return statSync(path.join(root, f)).isFile()
  } catch {
    return false
  }
}
const PKG_TEXT = new Set(["README.md", ...PKG_DOCS])
const isPkg = (f) => PKG_TEXT.has(f) || /^(components|bin|examples)\//.test(f)
// ⑥ 지어낸 짝말(term-map BLOCK) — 패키지 글과 컴포넌트 페이지(app/(kui)). 용어 결정 자체를 적은 줄은 뺀다
const TERM_LINE = /결정 (112|200)(?!\d)/
let blockFiles = 0
for (const f of tracked.filter(
  (f) => exists(f) && (isPkg(f) || f.startsWith("app/(kui)/"))
)) {
  blockFiles++
  readFileSync(path.join(root, f), "utf8")
    .split("\n")
    .forEach((line, i) => {
      if (TERM_LINE.test(line)) return
      for (const [old, use] of BLOCK)
        if (line.includes(old))
          failures.push(
            `${f}:${i + 1} 「${line.trim().slice(0, 60)}」 — 「${old}」 → ${use}(결정 200)`
          )
    })
}
// ⑦ 내부 기록 번호(term-map RECORD_NO) — 패키지 글과 컴포넌트 페이지(app/(kui))의 보이는 글. 앱 개발자는 결정 · 단계 · 회차 기록을 볼 수 없다.
//   컴포넌트 페이지는 사이트에 그려지는 글만 본다 — 주석 줄(// · * · /* · {/*로 시작)과 줄 끝 // 주석은 뺀다
const isKuiPage = (f) => f.startsWith("app/(kui)/") && /\.(tsx?|mjs)$/.test(f)
const shown = (line) => {
  const t = line.trim()
  if (/^(\/\/|\*|\/\*|\{\/\*)/.test(t)) return ""
  return line
    .replace(/\{?\/\*.*?\*\/\}?/g, "")
    .replace(/(^|\s)\/\/(?!\S*["'`]).*$/, "")
}
// 가이드의 근거 문서 표는 레포 안 문서를 출처로 보이는 기능이다 — 컴포넌트 페이지에서는 한글 이름 문서 정규식만 뺀다
const RECORD_KUI = RECORD_NO.filter((re) => !re.source.startsWith("docs"))
let recordFiles = 0
for (const f of tracked.filter(
  (f) => exists(f) && (isPkg(f) || isKuiPage(f))
)) {
  recordFiles++
  const kui = isKuiPage(f)
  readFileSync(path.join(root, f), "utf8")
    .split("\n")
    .forEach((raw, i) => {
      const line = kui ? shown(raw) : raw
      for (const re of kui ? RECORD_KUI : RECORD_NO) {
        const m = line.match(re)
        if (m)
          failures.push(
            `${f}:${i + 1} 「${line.trim().slice(0, 60)}」 — 내부 기록 번호 「${m[0]}」는 패키지 글 · 컴포넌트 페이지에 두지 않습니다(결정 200)`
          )
      }
    })
}

// ⑧ 인용 구간(<!-- terms off --> … <!-- terms on -->)은 변경 기록의 「전 → 뒤」에만 — 다른 파일에 두거나 짝이 맞지 않으면
//   ⑤가 그 아래를 통째로 건너뛰므로 막는다(GitLab 문서 지침 「문제 되는 줄만 좁게 끈다」)
let offPairs = 0
for (const f of tracked.filter((f) => exists(f) && /\.md$/.test(f))) {
  const lines = readFileSync(path.join(root, f), "utf8").split("\n")
  let open = 0
  lines.forEach((line, i) => {
    const isOff = TERMS_OFF.test(line)
    const isOn = TERMS_ON.test(line)
    if (!isOff && !isOn) return
    if (!TERMS_OFF_FILES.has(f)) {
      failures.push(
        `${f}:${i + 1} 용어 인용 구간은 ${[...TERMS_OFF_FILES].join(" · ")}에만 둡니다`
      )
      return
    }
    if (isOff) {
      if (open) failures.push(`${f}:${i + 1} 앞 구간을 닫기 전에 또 엽니다`)
      open = i + 1
    } else {
      if (!open) failures.push(`${f}:${i + 1} 열지 않은 구간을 닫습니다`)
      else offPairs++
      open = 0
    }
  })
  if (open)
    failures.push(
      `${f}:${open} 용어 인용 구간을 닫지 않았습니다(<!-- terms on -->)`
    )
}

if (failures.length) {
  console.error(`화면 용어 검사 실패 ${failures.length}건`)
  for (const f of failures) console.error(`- ${f}`)
  process.exit(1)
}
console.log(
  `화면 용어 검사 통과 — 파일 ${files.length} · 옛 용어 ${TERMS.length}개 없음 · 컴포넌트 파일 ${partFiles}의 UI 문구 0 · 문구 파일 ${COPY_FILES.length}의 해요체 0 · 개발자 글 ${devFiles.size}파일 ${devPieces.length}조각에 완역 용어 ${DEV_ONLY.length}개 없음 · 용어 표 옛 말 0 · 짝말 ${BLOCK.length}개(${blockFiles}파일) 0 · 내부 기록 번호(${recordFiles}파일) 0 · 용어 인용 구간 ${offPairs}쌍`
)
