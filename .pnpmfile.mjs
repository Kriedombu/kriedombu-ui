// pnpm pack · publish 때만 — 패키지 파일의 package.json을 패키지에 필요한 것으로 줄인다(scripts/lib/pkg-manifest.mjs). 설치에는 손대지 않는다
import path from "node:path"

import { packedManifest } from "./scripts/lib/pkg-manifest.mjs"

export const hooks = {
  beforePacking(pkg) {
    return packedManifest(pkg, path.join(import.meta.dirname, "dist"))
  },
}
