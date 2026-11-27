// pnpm pack · publish 때만 — 묶음의 package.json을 패키지 몫으로 줄인다(scripts/lib/pkg-manifest.mjs). 설치에는 손대지 않는다
import path from "node:path"

import { packedManifest } from "./scripts/lib/pkg-manifest.mjs"

export const hooks = {
  beforePacking(pkg) {
    return packedManifest(pkg, path.join(import.meta.dirname, "dist"))
  },
}
