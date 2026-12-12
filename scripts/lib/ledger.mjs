// 이월 장부(팩토리 guides/이월-장부.md — 다음 프로젝트에 넘길 것의 원본)를 읽는다(어드민 · 백엔드 보일러플레이트와 같은 형식).
// 잔재 검사(사용하는 앱 모드)가 「열린 ID가 사용하는 앱 docs/이월.md에 모두 있는가」를 보고, 빈 사용하는 앱 파생 테스트가 테스트 사용하는 앱의 docs/이월.md를 만든다.
// 장부 경로는 CARRY_LEDGER(없으면 팩토리 기본 경로) — 장부가 없는 기계(CI 등)면 null
import { existsSync, readFileSync } from "node:fs"
import { homedir } from "node:os"
import path from "node:path"

export const LEDGER =
  process.env.CARRY_LEDGER ??
  path.join(homedir(), "Documents/ddd/ddd-question-factory/guides/이월-장부.md")

/** 「열림」 상태의 장부 ID들(C-001 …) — 장부가 없으면 null */
export function openLedgerIds(file = LEDGER) {
  if (!existsSync(file)) return null
  return readFileSync(file, "utf8")
    .split("\n")
    .filter((line) => /^\|\s*C-\d+\s*\|/.test(line))
    .map((line) =>
      line
        .split("|")
        .map((c) => c.trim())
        .filter(Boolean)
    )
    .filter((cells) => (cells.at(-1) ?? "").startsWith("열림"))
    .map((cells) => cells[0] ?? "")
}
