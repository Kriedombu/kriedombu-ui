// 변형 이름 → 컴포넌트 — 대장(lib/presets/registry.json)의 variants 값으로 고른다 (backlog 30 · B39 · backlog 31 · B38)
// 부품은 공통이고 프리셋끼리 화면 코드를 복사하지 않는다 — 같은 변형을 여러 프리셋이 고를 수 있다(이름은 처음 쓴 시안)
//   예: w-l3은 머리글 · 바닥글 · 내 것을 「d-l1」로 고른다(W-L3은 배치 셋만 — 사용자 판정 2026-10-08)
// 같은 화면의 변형은 같은 모델(types.ts)을 받는다. 기본(base)의 화면 넷은 템플릿 자기 화면(/ · /sample)이라 화면 변형이 없다
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import type { Preset } from "@/lib/presets"

import { CardDetail } from "./d-l1/detail"
import { BannerHome } from "./d-l1/home"
import { ChipRowList } from "./d-l1/list"
import { CardsMe } from "./d-l1/me"
import { BarFooter, BarHeader } from "./d-l1/shell"
import { PanelDetail } from "./d-l3/detail"
import { ShelfHome } from "./d-l3/home"
import { ShelfList } from "./d-l3/list"
import { PanelMe } from "./d-l3/me"
import { AppFooter, AppHeader } from "./d-l3/shell"
import type {
  DetailModel,
  HomeModel,
  ListModel,
  MeModel,
  ShellProps,
} from "./types"
import { BandDetail } from "./w-l3/detail"
import { SplitHome } from "./w-l3/home"
import { SidebarList } from "./w-l3/list"

type Shell = (props: ShellProps) => React.ReactNode
type Screen<M> = (props: { model: M }) => React.ReactNode

export const HEADERS: Record<string, Shell> = {
  base: SiteHeader,
  "d-l1": BarHeader,
  "d-l3": AppHeader,
}

export const FOOTERS: Record<string, Shell> = {
  base: SiteFooter,
  "d-l1": BarFooter,
  "d-l3": AppFooter,
}

export const HOMES: Record<string, Screen<HomeModel>> = {
  "d-l1": BannerHome,
  "d-l3": ShelfHome,
  "w-l3": SplitHome,
}

/** 목록 변형 + 쪽 넘김 방식 — pages: 쪽 번호 · more: 「더 보기」(주소의 page = 보일 묶음 수) */
export const LISTS: Record<
  string,
  { view: Screen<ListModel>; paging: "pages" | "more" }
> = {
  "d-l1": { view: ChipRowList, paging: "pages" },
  "d-l3": { view: ShelfList, paging: "pages" },
  "w-l3": { view: SidebarList, paging: "more" },
}

export const DETAILS: Record<string, Screen<DetailModel>> = {
  "d-l1": CardDetail,
  "d-l3": PanelDetail,
  "w-l3": BandDetail,
}

export const MES: Record<string, Screen<MeModel>> = {
  "d-l1": CardsMe,
  "d-l3": PanelMe,
}

function pick<T>(
  map: Record<string, T>,
  part: string,
  name: string,
  preset: string
): T {
  const v = map[name]
  if (!v)
    throw new Error(
      `프리셋「${preset}」의 ${part} 변형「${name}」이 없다 — components/presets/variants.tsx`
    )
  return v
}

export const headerOf = (p: Preset) =>
  pick(HEADERS, "머리글", p.variants.header, p.id)
export const footerOf = (p: Preset) =>
  pick(FOOTERS, "바닥글", p.variants.footer, p.id)
export const homeOf = (p: Preset) => pick(HOMES, "메인", p.variants.home, p.id)
export const listOf = (p: Preset) => pick(LISTS, "목록", p.variants.list, p.id)
export const detailOf = (p: Preset) =>
  pick(DETAILS, "상세", p.variants.detail, p.id)
export const meOf = (p: Preset) => pick(MES, "내 것", p.variants.me, p.id)
