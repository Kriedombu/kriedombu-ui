import type { ReactNode } from "react"

import pkg from "../../package.json"
import { ShowcaseFrame } from "./frame"
import { PlayProvider } from "./intro/play"
import { AREAS, sectionNavs } from "./site"
import "./showcase.css"

/** 문서 사이트 셸(서버) — 사이트맵을 만들어 셸에 넘긴다. 사이트 색은 청록(seed-8) 강조 + 무채색 바탕(설계 2절 · showcase.css 머리) */
export function Showcase({ children }: { children: ReactNode }) {
  return (
    <div className="sc-site" data-kui-theme="seed-8">
      <PlayProvider>
        <ShowcaseFrame
          nav={AREAS.map(({ href, label }) => ({ href, label }))}
          sections={sectionNavs()}
          version={pkg.version}
        >
          {children}
        </ShowcaseFrame>
      </PlayProvider>
    </div>
  )
}
