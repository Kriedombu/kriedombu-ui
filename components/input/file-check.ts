// 파일 검사 — 형식 → 크기 순서(명세 20 · 대런 웹 file-field.tsx)
const UNITS = ["B", "KB", "MB", "GB"]

/** 1240000 → 「1.2MB」 */
export function formatBytes(n: number) {
  let v = n
  let i = 0
  while (v >= 1024 && i < UNITS.length - 1) {
    v /= 1024
    i++
  }
  return `${i === 0 || v >= 10 ? Math.round(v) : v.toFixed(1)}${UNITS[i]}`
}

/** input accept 규칙(.확장자 · 형식/* · 형식/세부)에 맞나 */
export function isAccepted(file: File, accept: string) {
  const tokens = accept
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
  if (!tokens.length) return true
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()
  return tokens.some((t) =>
    t.startsWith(".")
      ? name.endsWith(t)
      : t.endsWith("/*")
        ? type.startsWith(t.slice(0, -1))
        : type === t
  )
}

export type FileRules = {
  accept?: string
  /** 형식 오류 글에 쓸 이름 — 없으면 accept */
  acceptLabel?: string
  /** 한 파일 최대 크기(바이트) */
  maxSize?: number
}

type Copy = {
  wrongType: (kinds: string, name: string) => string
  tooBig: (max: string, name: string, size: string) => string
  blank: (name: string) => string
}

/** 받을 수 있으면 null, 아니면 까닭 */
export function fileProblem(
  f: File,
  { accept, acceptLabel, maxSize }: FileRules,
  copy: Copy
): string | null {
  if (accept && !isAccepted(f, accept))
    return copy.wrongType(acceptLabel ?? accept, f.name)
  if (maxSize && f.size > maxSize)
    return copy.tooBig(formatBytes(maxSize), f.name, formatBytes(f.size))
  if (f.size === 0) return copy.blank(f.name)
  return null
}

/** 입력에 파일을 넣는다 — 폼 데이터에 실리게(놓은 것 · 앞 파일 되살리기) */
export function putFiles(input: HTMLInputElement, files: readonly File[]) {
  const dt = new DataTransfer()
  for (const f of files) dt.items.add(f)
  input.files = dt.files
}

/** 놓은 것 — 폴더는 이름만 */
export function readDrop(dt: DataTransfer) {
  const files: File[] = []
  const folders: string[] = []
  const items = [...dt.items].filter((i) => i.kind === "file")
  if (!items.length) return { files: [...dt.files], folders }
  for (const item of items) {
    const entry = item.webkitGetAsEntry?.()
    if (entry?.isDirectory) folders.push(entry.name)
    else {
      const f = item.getAsFile()
      if (f) files.push(f)
    }
  }
  return { files, folders }
}
