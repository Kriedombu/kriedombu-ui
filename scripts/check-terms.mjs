// 화면 용어 검사 — 화면 문구(app · components · lib의 문자열 · JSX 글)에 옛 용어가 다시 들어오지 않는가(docs/backlog.md 72 · 73)
//   사용자 판정 2026-10-31: 「만든 때 · 고친 때」 같은 지어낸 말 대신 일반적인 웹 서비스 용어(국내 쇼핑몰 · 예약 · 신청 사이트에서 흔한 말).
//   어드민(editable-landing-admin scripts/check-terms.mjs)과 같은 꼴 · 옛 말 → 쓸 말을 아래 표 한 곳에 둔다
//   주석은 보지 않는다(코드 설명은 그대로 둬도 된다). 한국어는 문자열 · JSX 글에만 있으므로 주석을 뺀 줄 전체를 본다
// 문구 한 곳 · 합니다체(이월 C-039 「화면 글은 레포마다 문구 파일 한 곳 · 문체는 합니다체 — 문구 검사 동반」 · W1-첫일 3절 9 「부품 파일에 한국어 0」)
//   ② 부품 파일(components/ — 문구 components/copy와 개발 도구 — 테마 만들기 components/theme · 조립 린트 components/lint · 렌더 검사 components/testing(메시지는 앱 개발자에게 가는 글 · D10 ②) — 는 뺌)의 주석 밖 한글은 개발자 알림 꼴만 —
//      그 줄의 글이 「kriedombu-ui」 · 「이름:」 · 「${이름}:」으로 시작하거나(throw · console의 글) 한글 범위를 재는 정규식. 화면 글(JSX 글 · aria-label 등)은 0
//   ③ 문구 파일(components/copy/ko.ts · lib/screens/copy.ts · lib/screens/screen-copy.ts)에 해요체 끝맺음 0(「~해 주세요」 · 「~하세요」 같은 청하는 꼴은 씀 — 규칙 4.13)
import { readdirSync, readFileSync, statSync } from "node:fs"
import path from "node:path"

import { devTexts, lineOf } from "./lib/dev-text.mjs"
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
// ② 부품 파일의 화면 글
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
      `${rel}:${i + 1} 「${line.trim().slice(0, 60)}」 — 부품의 화면 글은 components/copy/ko.ts 한 곳(C-039)`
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

// ④ 개발자 글(가이드 · README · 컴포넌트 목록 · 컴포넌트 쪽 사용법 · 데모 절 제목 · 설명)의 완역 용어(결정 112 · docs/용어-개발자글.md)
//    자리는 scripts/lib/dev-text.mjs가 뽑는다 — README는 코드 울타리 · 인라인 코드 밖, .ts(x)는 주석 밖 글(데모는 <Section> title · note,
//    _registry는 title). 화면 문구 파일(components/copy · lib/screens)과 데모 안의 흉내 낸 앱 글은 보지 않는다. 「」 안 인용은 뺀다.
//    뜻이 하나인 옛 말만 — 칸 · 줄 · 자리 · 판 · 묶음처럼 뜻이 여럿인 말은 문장마다 사람이 본다
const DEV_TERMS = [
  [/촘촘|넉넉/, "compact · roomy(밀도 density)"],
  [/씨앗/, "시드"],
  [/뿌리 레이아웃|앱 뿌리/, "루트 레이아웃"],
  [/(?<![가-힣])움직임/, "모션 · 동작 줄이기"],
  [/굳힌 테마/, "프리셋 테마"],
  [/단추/, "버튼"],
  [/(?<![/])부품(?!-)/, "컴포넌트"],
  [
    /판 올리기|판 태그|(?<![가-힣])[부주] 판(?![가-힣])/,
    "버전 올리기 · 버전 태그 · 부 버전",
  ],
  [/초점/, "포커스"],
  [/서랍/, "드로어"],
  [/머리글/, "헤더"],
  [/바닥글/, "푸터"],
  [/도는 표시/, "스피너"],
  [/경로 표시/, "breadcrumb"],
  [/이름표/, "라벨"],
  [/말풍선|풍선/, "popover · 툴팁"],
  [/한 페이지 설명|부품 목차/, "가이드 · 컴포넌트 목록"],
  [/견본/, "데모 · 샘플 화면 · 시안"],
  [/쓰는 법|언제 쓰나|쓰지 말 것/, "사용법 · 사용할 때 · 사용하지 않을 때"],
  [/글쇠|꼬리표|나눔선|얼굴 사진/, "키 · 태그 · 구분선 · 아바타"],
  [
    /미끄럼 막대|정도 막대|이동 막대|옆 메뉴/,
    "슬라이더 · 미터 · 내비게이션 진행 바 · 사이드 내비게이션",
  ],
  [/재전송 키|새로 받기/, "멱등성 키 · 새로고침"],
  [/깨는 바꿈|없앨 예정/, "호환되지 않는 변경 · 제거 예정(deprecated)"],
  [
    /척도|글 단계|상태 회색|뜻 색|문턱|갈림/,
    "스케일 · 타이포그래피 스케일 · 상태 색 · 시맨틱 색 · 임계값 · 면 구분",
  ],
  [
    /나눔 선택|아래 시트|끄는 두 패널|줄 목록|선택 칸/,
    "segmented control · bottom sheet · 크기 조절 분할 패널 · 리스트 · 항목 배열 · 셀렉트 · 선택 항목",
  ],
]
const devPieces = devTexts(root)
const devFiles = new Set(devPieces.map((p) => p.file))
for (const p of devPieces) {
  const text = p.text.replace(/「[^」]*」/g, "「」").replace(/\s+/g, " ")
  for (const [old, use] of DEV_TERMS)
    if (old.test(text))
      failures.push(
        `${p.file}:${lineOf(p.src, p.start)} 「${text.trim().slice(0, 60)}」 — 개발자 글 ${use}(결정 112)`
      )
}

if (failures.length) {
  console.error(`화면 용어 검사 실패 ${failures.length}건`)
  for (const f of failures) console.error(`- ${f}`)
  process.exit(1)
}
console.log(
  `화면 용어 검사 통과 — 파일 ${files.length} · 옛 용어 ${TERMS.length}묶음 없음 · 부품 파일 ${partFiles}의 화면 글 0 · 문구 파일 ${COPY_FILES.length}의 해요체 0 · 개발자 글 ${devFiles.size}파일 ${devPieces.length}조각에 완역 용어 ${DEV_TERMS.length}묶음 없음`
)
