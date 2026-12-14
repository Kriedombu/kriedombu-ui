import type { Metadata } from "next"

import {
  ButtonLink,
  CardGrid,
  EmptyState,
  FilterDrawer,
  FilterPanel,
  LinkCard,
  ListPage,
  ListPageFilterToggle,
  SearchField,
  SectionHead,
  Stack,
  type FilterPanelGroup,
} from "kriedombu-ui"

import { SCREENS } from "../../../(sample)/_sample/registry"
import { LAYERS } from "../../../(kui)/parts/layers"
import { PARTS } from "../../../(kui)/parts/registry"
import { PartsChips } from "./chips"
import { partsHref } from "./path"

export const metadata: Metadata = { title: "컴포넌트" }

/** 한 행 — 컴포넌트(PARTS 135)와 샘플 · 예제 화면(SCREENS 22)을 같은 꼴로. 출처(kind)를 카드에 적는다 */
type Row = {
  key: string
  kind: "컴포넌트" | "화면"
  no: string
  slug: string
  /** 영문 이름 — 화면은 없음 */
  name?: string
  title: string
  group: string
  layer: string
  href: string
}
const ROWS: Row[] = [
  ...PARTS.map((p) => ({
    key: `part-${p.slug}`,
    kind: "컴포넌트" as const,
    no: p.no,
    slug: p.slug,
    name: p.name,
    title: p.title,
    group: p.group,
    layer: p.layer,
    href: `/parts/${p.slug}`,
  })),
  ...SCREENS.map((s) => ({
    key: `screen-${s.slug}`,
    kind: "화면" as const,
    no: s.no,
    slug: s.slug,
    title: s.title,
    group: s.group,
    layer: s.layer,
    href: s.path,
  })),
]
/** 그룹 — 레지스트리에 나온 순서(컴포넌트 15 · 화면 3). 주소 값은 레지스트리의 그룹 이름 그대로(영문 식별자가 없음) */
const GROUP_NAMES = [...new Set(ROWS.map((r) => r.group))]
/** 단계 — 주소 값은 layers.ts의 en 소문자(atoms · molecules · organisms · templates · pages) */
const LAYER_KEYS = LAYERS.map((l) => ({
  key: l.en.toLowerCase(),
  name: l.name,
}))

const one = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v[0] : v)?.trim() || undefined

function matches(r: Row, q: string) {
  const t = q.toLowerCase()
  return [r.no, r.name, r.title, r.slug].some((v) =>
    v?.toLowerCase().includes(t)
  )
}

/**
 * 공개 미리보기의 컴포넌트 목록(결정 206) — 주소(q · layer · group)가 화면 상태의 기준이다. 서버가 searchParams로 거른다.
 * - 검색은 제출(Enter · 버튼 — 폼 GET · 기록 한 칸) · 필터는 단계 · 그룹 하나씩(링크 · replace 없이 기록 한 칸) · 셋은 AND
 * - 모르는 단계 · 그룹 값은 걸지 않는다(전체)
 * - 결과는 그룹마다 SectionHead + CardGrid(가로 카드 — 1280 필터 옆 3열 · 390 1열)
 */
export default async function PartsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = await searchParams
  const layer = LAYER_KEYS.find((l) => l.key === one(sp.layer))
  const group = GROUP_NAMES.find((g) => g === one(sp.group))
  const q = one(sp.q)
  const state = { layer: layer?.key, group, q }

  const byLayer = (r: Row) => !layer || r.layer === layer.name
  const byGroup = (r: Row) => !group || r.group === group
  const byQ = (r: Row) => !q || matches(r, q)
  const rows = ROWS.filter((r) => byLayer(r) && byGroup(r) && byQ(r))

  // 필터 수는 다른 조건을 건 채로 센다(이 항목을 고르면 나올 수)
  const groups: FilterPanelGroup[] = [
    {
      title: "단계",
      items: [
        {
          label: "전체",
          href: partsHref({ ...state, layer: undefined }),
          isCurrent: !layer,
          count: ROWS.filter((r) => byGroup(r) && byQ(r)).length,
        },
        ...LAYER_KEYS.map((l) => ({
          label: l.name,
          href: partsHref({ ...state, layer: l.key }),
          isCurrent: layer?.key === l.key,
          count: ROWS.filter((r) => r.layer === l.name && byGroup(r) && byQ(r))
            .length,
        })),
      ],
    },
    {
      title: "그룹",
      items: [
        {
          label: "전체",
          href: partsHref({ ...state, group: undefined }),
          isCurrent: !group,
          count: ROWS.filter((r) => byLayer(r) && byQ(r)).length,
        },
        ...GROUP_NAMES.map((g) => ({
          label: g,
          href: partsHref({ ...state, group: g }),
          isCurrent: group === g,
          count: ROWS.filter((r) => r.group === g && byLayer(r) && byQ(r))
            .length,
        })),
      ],
    },
  ]
  const active = [layer, group, q].filter(Boolean).length
  const shown = GROUP_NAMES.map((g) => ({
    group: g,
    rows: rows.filter((r) => r.group === g),
  })).filter((s) => s.rows.length)

  return (
    <ListPage
      header={{
        title: "컴포넌트",
        meta: active
          ? `${rows.length}개 · 전체 ${ROWS.length}개`
          : `전체 ${ROWS.length}개`,
      }}
      filter={{
        label: "필터",
        children: <FilterPanel groups={groups} replace={false} />,
      }}
    >
      <Stack gap="section">
        <Stack gap="card">
          <SearchField
            label="컴포넌트 검색"
            value={q ?? ""}
            isInstant={false}
            keep={{ layer: state.layer, group: state.group }}
            placeholder="이름 · 한글 제목 · slug · 번호"
          />
          <ListPageFilterToggle>
            <FilterDrawer
              label="필터"
              count={(layer ? 1 : 0) + (group ? 1 : 0)}
              resetHref={partsHref({ q })}
              replace={false}
            >
              <FilterPanel groups={groups} headingLevel={3} replace={false} />
            </FilterDrawer>
          </ListPageFilterToggle>
          <PartsChips
            state={state}
            labels={{ layer: layer?.name, group }}
            total={rows.length}
            allTotal={ROWS.length}
          />
        </Stack>
        {shown.length === 0 ? (
          <EmptyState
            title="조건에 맞는 항목이 없습니다"
            description="검색어나 필터를 바꾸거나 필터를 초기화합니다."
            actions={
              <ButtonLink href={partsHref({})} variant="outline">
                필터 초기화
              </ButtonLink>
            }
          />
        ) : (
          shown.map((s) => (
            <Stack key={s.group} gap="card">
              <SectionHead
                title={s.group}
                level={2}
                description={`${s.rows.length}개`}
              />
              <CardGrid orientation="horizontal" aria-label={`${s.group} 목록`}>
                {s.rows.map((r) => (
                  <LinkCard
                    key={r.key}
                    href={r.href}
                    orientation="horizontal"
                    eyebrow={`${r.kind} · ${r.layer} · ${r.no}`}
                    title={r.name ?? r.title}
                    description={r.name ? r.title : r.href}
                  />
                ))}
              </CardGrid>
            </Stack>
          ))
        )}
      </Stack>
    </ListPage>
  )
}
