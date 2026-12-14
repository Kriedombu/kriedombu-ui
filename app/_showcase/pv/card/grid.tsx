"use client"
import {
  CardGrid,
  DetailList,
  LinkCard,
  OverviewPage,
  Panel,
  Photo,
  Split,
} from "kriedombu-ui"

export const frame = "scene"

const draw = (body: string, bg: string) =>
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="${bg}"/>${body}</svg>`
  )
const SHAPES = [
  draw(
    `<rect x="40" y="40" width="70" height="100" fill="#a8a8a2"/><rect x="130" y="70" width="70" height="70" fill="#cbcbc6"/><rect x="220" y="20" width="70" height="120" fill="#8e8e88"/>`,
    "#e6e6e3"
  ),
  draw(
    `<circle cx="110" cy="90" r="46" fill="#a8a8a2"/><rect x="180" y="44" width="92" height="92" fill="#cbcbc6"/>`,
    "#ebebe8"
  ),
  draw(
    `<path d="M0 140l90-70 70 50 60-40 100 60v40H0z" fill="#a8a8a2"/>`,
    "#e2e2df"
  ),
]
const PROJECTS = [
  { href: "/projects/site", title: "웹사이트 개편" },
  { href: "/projects/app", title: "모바일 앱 2.0" },
  { href: "/projects/guide", title: "디자인 가이드" },
  { href: "/projects/report", title: "연간 보고서" },
  { href: "/projects/onboarding", title: "온보딩 개선" },
  { href: "/projects/search", title: "검색 개선" },
]

export default function Preview() {
  return (
    <OverviewPage header={{ title: "프로젝트" }}>
      <Split asideWidth={320}>
        <CardGrid size="sm" photoRatio="16:9">
          {PROJECTS.map((p, i) => (
            <LinkCard
              key={p.href}
              href={p.href}
              title={p.title}
              media={
                <Photo
                  src={SHAPES[i % SHAPES.length]}
                  alt=""
                  ratio="16:9"
                  fit="cover"
                />
              }
            />
          ))}
        </CardGrid>
        <Panel title="이번 주 일정" headingLevel={2}>
          <DetailList
            items={[
              { label: "월요일", value: "기획 회의" },
              { label: "수요일", value: "디자인 검토" },
              { label: "금요일", value: "배포" },
            ]}
          />
        </Panel>
      </Split>
    </OverviewPage>
  )
}
