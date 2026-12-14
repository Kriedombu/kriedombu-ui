"use client"
import { LinkCard, Photo, Rail } from "kriedombu-ui"

const draw = (body: string, bg: string) =>
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="${bg}"/>${body}</svg>`
  )
const DOCS = [
  {
    href: "/docs/report",
    title: "분기 보고서",
    src: draw(
      `<rect x="40" y="40" width="70" height="100" fill="#a8a8a2"/><rect x="130" y="70" width="70" height="70" fill="#cbcbc6"/><rect x="220" y="20" width="70" height="120" fill="#8e8e88"/>`,
      "#e6e6e3"
    ),
  },
  {
    href: "/docs/minutes",
    title: "12월 회의록",
    src: draw(
      `<rect x="60" y="40" width="200" height="14" fill="#a8a8a2"/><rect x="60" y="74" width="160" height="14" fill="#cbcbc6"/><rect x="60" y="108" width="180" height="14" fill="#cbcbc6"/>`,
      "#ebebe8"
    ),
  },
  {
    href: "/docs/guide",
    title: "디자인 가이드",
    src: draw(
      `<circle cx="110" cy="90" r="46" fill="#a8a8a2"/><rect x="180" y="44" width="92" height="92" fill="#cbcbc6"/>`,
      "#e2e2df"
    ),
  },
  {
    href: "/docs/onboarding",
    title: "온보딩 안내",
    src: draw(
      `<path d="M0 140l90-70 70 50 60-40 100 60v40H0z" fill="#a8a8a2"/>`,
      "#e8e8e5"
    ),
  },
  {
    href: "/docs/budget",
    title: "예산 계획",
    src: draw(
      `<path d="M40 140h240M40 140V40" stroke="#8e8e88" stroke-width="8" fill="none"/><path d="M60 120l60-40 50 20 80-60" stroke="#a8a8a2" stroke-width="10" fill="none"/>`,
      "#e4e4e1"
    ),
  },
]

export default function Preview() {
  return (
    <Rail title="최근 본 문서" headingLevel={3} hasDots={false}>
      {DOCS.map((d) => (
        <LinkCard
          key={d.href}
          href={d.href}
          title={d.title}
          media={<Photo src={d.src} alt="" ratio="16:9" fit="cover" />}
        />
      ))}
    </Rail>
  )
}
