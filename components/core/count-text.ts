// 글자 세기 · 나누기 한 곳 — 23 CharacterCount · 13 · 14의 한도(use-field-text) · 88 Avatar 첫 글자 · 76 Breadcrumb 자르기가 같은 함수를 쓴다
// 세는 법 셋: "utf16"(기본 — 브라우저 maxlength · JavaScript length와 같음) · "codepoint"(유니코드 코드 포인트 — 서버가 코드 포인트로 셀 때) ·
// "grapheme"(보이는 글자 — Intl.Segmenter grapheme 클러스터: 👍🏽 · 👨‍👩‍👧 · 🇰🇷 · 풀어 쓴 한글 한 음절이 모두 1). 함수를 주면 그 법으로 센다

/** 세는 법 — 이름이나 함수 */
export type CountBy =
  "utf16" | "codepoint" | "grapheme" | ((v: string) => number)

let segmenter: Intl.Segmenter | null | undefined
/** grapheme 클러스터(보이는 글자)으로 나눈다 — Intl.Segmenter가 없는 곳에서는 코드 포인트로 */
export function graphemes(text: string): string[] {
  if (segmenter === undefined)
    segmenter =
      typeof Intl !== "undefined" && "Segmenter" in Intl
        ? new Intl.Segmenter("ko", { granularity: "grapheme" })
        : null
  return segmenter
    ? Array.from(segmenter.segment(text), (s) => s.segment)
    : [...text]
}

/** 세는 법에 맞는 세는 함수 */
export function counter(by: CountBy = "utf16"): (v: string) => number {
  if (typeof by === "function") return by
  if (by === "codepoint") return (v) => [...v].length
  if (by === "grapheme") return (v) => graphemes(v).length
  return (v) => v.length
}

/** 브라우저의 maxlength가 같은 법으로 세는가(UTF-16) — 그때만 브라우저에 맡긴다 */
export const isNativeCount = (by?: CountBy) =>
  by === undefined || by === "utf16"
