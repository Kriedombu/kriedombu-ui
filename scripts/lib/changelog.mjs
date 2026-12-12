// CHANGELOG.md 버전 섹션 읽기 — GitHub 릴리스 본문(scripts/release-notes.mjs)이 쓴다(결정 196 후속)

/** CHANGELOG 글 → [{ version, body }](위에서 아래 순서) */
export function changelogSections(text) {
  const parts = text.split(/^## \[/m).slice(1)
  return parts.map((p) => {
    const version = p.slice(0, p.indexOf("]"))
    const body = p.slice(p.indexOf("\n") + 1).trim()
    return { version, body }
  })
}
