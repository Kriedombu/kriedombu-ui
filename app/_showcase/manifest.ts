// 컴포넌트 매니페스트(components/manifest/components/*.json — 패키지가 내는 기계용 설명) 읽기 — 서버에서만(빌드 때 파일)
import { readFileSync, readdirSync } from "node:fs"
import path from "node:path"

import type { Part } from "../(kui)/parts/registry"
import { firstName } from "./site"

export type ManifestProp = {
  name: string
  type?: string
  required?: boolean
  description?: string
  default?: string
}
export type Manifest = {
  name: string
  /** 형 선언 파일(dist/…/X.d.ts — 원본은 components/…/X.tsx) */
  path?: string
  import?: string
  passthrough?: string[]
  summary?: string
  avoid?: string
  description?: string
  layer?: string
  part?: { slug: string }
  props?: ManifestProp[] | Record<string, unknown>
  replaces?: { heroui?: string[] }
}

const DIR = path.join(process.cwd(), "components/manifest/components")
export const ALL_MANIFESTS: Manifest[] = readdirSync(DIR)
  .filter((f) => f.endsWith(".json"))
  .map((f) => JSON.parse(readFileSync(path.join(DIR, f), "utf8")) as Manifest)

/** 레지스트리 행의 매니페스트 — 행의 첫 이름과 같은 것, 없으면 그 slug의 첫 것 */
export function manifestOf(p: Part): Manifest | undefined {
  const same = ALL_MANIFESTS.filter((m) => m.part?.slug === p.slug)
  return same.find((m) => m.name === firstName(p)) ?? same[0]
}

/** 레지스트리 행에 묶인 매니페스트 모두(한 행에 이름이 여럿 — 「Popover · Menu」) */
export const manifestsOf = (p: Part): Manifest[] =>
  ALL_MANIFESTS.filter((m) => m.part?.slug === p.slug)
