// 패키지 앱(scripts/pkg-app.mjs)의 package.json — 레포 package.json에서 앱이 읽는 칸만 옮긴다.
//   데모 앱(쇼케이스 app/_showcase)이 레포 package.json을 import해 version · peerDependencies를 그린다 — 패키지 앱에도 같은 칸이 있어야 빌드된다.
//   check:pkg ⑫가 app/의 `import <이름> from "…/package.json"` 뒤 `<이름>.<칸>`이 모두 여기 있는지 본다(앱이 새 칸을 읽기 시작하면 커밋 전에 실패)
/** pkg = 레포 package.json · tgz = 패키지 앱 폴더 안 패키지 파일 이름 */
export function packAppPackageJson(pkg, tgz) {
  return {
    name: "kriedombu-ui-pack-app",
    private: true,
    type: "module",
    // 쇼케이스가 그리는 판 · 피어(앱 안 글 — 설치에는 쓰이지 않는다: 피어는 모두 dependencies에도 같은 판으로 있다)
    version: pkg.version,
    peerDependencies: pkg.peerDependencies,
    dependencies: { ...pkg.dependencies, "kriedombu-ui": `file:./${tgz}` },
    devDependencies: pkg.devDependencies,
    packageManager: pkg.packageManager,
    engines: pkg.engines,
  }
}

/** app/ 파일이 레포 package.json에서 읽는 칸 — [파일, 칸][] */
export function appPackageFields(files, readText) {
  const out = []
  for (const f of files) {
    const text = readText(f)
    for (const [, id] of text.matchAll(
      /import\s+(\w+)\s+from\s+["'](?:\.\.\/)+package\.json["']/g
    ))
      for (const [, field] of text.matchAll(
        new RegExp(`\\b${id}\\.(\\w+)`, "g")
      ))
        out.push([f, field])
  }
  return out
}

/**
 * 패키지 앱에 데이터로 옮기는 레포 파일 — 문서 사이트(app/_showcase · app/(docs))가 빌드 때 fs로 읽는 것(글로 읽을 뿐 import하지 않음).
 * components/ 아래 것은 패키지 앱 tsconfig에서 뺀다(타입 검사 · 번들에 들지 않음 — 패키지 경계는 그대로 설치한 tgz 하나).
 * check:pkg ⑬이 app/의 `path.join(process.cwd() | ROOT, "…")`가 모두 여기나 데모 앱 파일(COPY)에 드는지 본다
 */
export const SHOWCASE_DATA = [
  "docs",
  "components/manifest",
  "components/tokens/tokens.json",
  "components/lint/rules.ts",
  "components/copy/ko.ts",
]

/** app/ 파일이 빌드 때 읽는 레포 경로 — [파일, 경로, 뒤에 바뀌는 조각이 붙는가, existsSync로 없음을 받는가][] */
export function appReadPaths(files, readText) {
  const out = []
  for (const f of files) {
    const text = readText(f)
    // ROOT 같은 이름에 process.cwd()를 담은 것도 따라간다
    const roots = ["process\\.cwd\\(\\)"]
    for (const [, id] of text.matchAll(
      /\b(?:const|let)\s+(\w+)\s*=\s*process\.cwd\(\)/g
    ))
      roots.push(`\\b${id}\\b`)
    const re = new RegExp(
      `path\\.join\\(\\s*(?:${roots.join("|")})\\s*,\\s*((?:"[^"]*"\\s*,?\\s*)+)([^)]*)\\)`,
      "g"
    )
    for (const m of text.matchAll(re)) {
      const parts = [...m[1].matchAll(/"([^"]*)"/g)].map((x) => x[1])
      const before = text.slice(Math.max(0, m.index - 40), m.index)
      out.push([
        f,
        parts.join("/"),
        m[2].trim() !== "",
        /existsSync\(\s*$/.test(before),
      ])
    }
  }
  return out
}

/** 경로가 옮긴 것(COPY ∪ SHOWCASE_DATA) 안에 드는가 — 그 경로가 옮긴 것 자체이거나 그 아래 */
export const coveredBy = (p, copies) =>
  copies.some((c) => p === c || p.startsWith(c + "/"))

/** 패키지 앱에 옮기는 데모 앱 파일(components/는 옮기지 않는다 — 설치한 tgz로) */
export const APP_COPY = [
  "app",
  "lib",
  "hooks",
  "public",
  "next.config.ts",
  "postcss.config.mjs",
  "pnpm-workspace.yaml",
  "pnpm-lock.yaml",
  // 판정 목차(검토 빌드의 / — app/(kui)/review-index.tsx)가 읽는 W2 판정 · 문서 사이트가 빌드 때 읽는 글(SHOWCASE_DATA에 docs가 듦)
  // 예제 페이지(D10 ⑤ — app/examples/[slug]가 그림). 앱 형태 파일이라 패키지 앱에서는 설치한 패키지로 빌드된다(앱이 dist/examples를 옮겨 쓴 모습)
  "examples",
]
