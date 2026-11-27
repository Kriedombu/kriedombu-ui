// 화면 용어 검사 — 화면 문구(app · components · lib의 문자열 · JSX 글)에 옛 용어가 다시 들어오지 않는가(docs/backlog.md 72 · 73)
//   사용자 판정 2026-10-31: 「만든 때 · 고친 때」 같은 지어낸 말 대신 일반적인 웹 서비스 용어(국내 쇼핑몰 · 예약 · 신청 사이트에서 흔한 말).
//   어드민(editable-landing-admin scripts/check-terms.mjs)과 같은 꼴 · 옛 말 → 쓸 말을 아래 표 한 곳에 둔다
//   주석은 보지 않는다(코드 설명은 그대로 둬도 된다). 한국어는 문자열 · JSX 글에만 있으므로 주석을 뺀 줄 전체를 본다
import { readdirSync, readFileSync, statSync } from "node:fs"
import path from "node:path"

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
            `${path.relative(root, file)}:${i + 1} 「${code.trim().slice(0, 60)}」 — ${use}`
          )
    })
}

if (failures.length) {
  console.error(`화면 용어 검사 실패 ${failures.length}건`)
  for (const f of failures) console.error(`- ${f}`)
  process.exit(1)
}
console.log(
  `화면 용어 검사 통과 — 파일 ${files.length} · 옛 용어 ${TERMS.length}묶음 없음`
)
