/** 클래스 잇기 — 빈 것은 뺀다 */
export const cx = (...a: (string | false | null | undefined)[]) =>
  a.filter(Boolean).join(" ")
