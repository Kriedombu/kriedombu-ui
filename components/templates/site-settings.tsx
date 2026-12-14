"use client"

// 웹 셸 헤더의 보기 설정(SiteFrame settings). 닫힌 슬롯: 앱은 묶음 · 선택지 · 주소(데이터)만 주고, 그리기 · 키보드 · 좁은 너비 옮김은 템플릿이 한다.
// 선택지는 「주소를 바꾸는 링크」 — 고르면 기록을 쌓지 않고(replace) 스크롤을 그대로 둔 채 그 주소로 바뀐다(FilterPanel 링크 줄과 같은 방식 · 새로고침 · 링크 공유에 남음).
// 넓으면 헤더의 아이콘 버튼 → 팝오버, 좁으면(navWideFrom 아래) 메뉴 드로어 안 같은 묶음.
// 선택지 넷까지는 세그먼트 한 줄(35 SegmentedControl 값), 다섯부터는 두 열 링크 줄(FilterPanel 줄 값) — 색 점(swatch)은 장식
// 근거: Primer 헤더 테마 메뉴 · Atlassian Theme 버튼(헤더 오른쪽 아이콘 → 패널) · 링크 선택지는 GOV.UK 필터 링크
import { SlidersHorizontal } from "lucide-react"
import { useId } from "react"

import { AppLink } from "../behavior/aria-router.tsx"
import { IconButton } from "../button/IconButton.tsx"
import { Popover } from "../overlay/Popover.tsx"

/** 보기 설정 한 선택지 — 고르면 이 주소로 바뀐다(기록을 더하지 않음 · 스크롤 그대로) */
export type SiteFrameSettingOption = {
  label: string
  /** 이 선택지를 고른 주소 */
  href: string
  /** 지금 고른 것(aria-current) */
  isCurrent?: boolean
  /** 색 점 — CSS 색 값(테마 고르기). 장식이라 읽지 않는다 */
  swatch?: string
}

/** 보기 설정 한 묶음(테마 · 밀도 …) — 이름 · 무엇을 바꾸는지 · 선택지 · 값 설명 */
export type SiteFrameSettingGroup = {
  label: string
  /** 이 묶음이 바꾸는 것 · 바꾸지 않는 것 한 줄 */
  description?: string
  options: readonly SiteFrameSettingOption[]
  /** 선택지 아래 값 설명(「촘촘 높이 32 · 글 14 …」) */
  detail?: string
}

/** 헤더 보기 설정 — 아이콘 버튼 이름 · 패널 제목(label) · 닿는 범위(description) · 묶음 · 기본값으로 · 맨 아래 덧말 */
export type SiteFrameSettings = {
  label: string
  /** 설정이 닿는 범위 한 줄(「문서 안 미리보기 상자에만 닿습니다」) */
  description?: string
  groups: readonly SiteFrameSettingGroup[]
  /** 모든 묶음을 기본값으로 — 그 주소로 바뀐다 */
  reset?: { label: string; href: string }
  /** 맨 아래 덧말(「라이트 · 다크는 헤더의 모드 버튼입니다」) */
  note?: string
}

/** 세그먼트 한 줄로 그리는 선택지 수의 끝 — 다섯부터는 두 열 링크 줄 */
const ROW_MAX = 4

function Group({ group }: { group: SiteFrameSettingGroup }) {
  const id = useId()
  const row = group.options.length <= ROW_MAX
  return (
    <div
      role="group"
      aria-labelledby={`${id}-l`}
      aria-describedby={group.description ? `${id}-d` : undefined}
      className="kui-site-set-group"
      data-slot="site-settings-group"
    >
      <span id={`${id}-l`} className="kui-site-set-label">
        {group.label}
      </span>
      {group.description && (
        <span id={`${id}-d`} className="kui-site-set-desc">
          {group.description}
        </span>
      )}
      <ul
        className={row ? "kui-seg-frame kui-site-set-row" : "kui-site-set-list"}
      >
        {group.options.map((o) => (
          <li key={o.href + o.label} className="kui-site-set-li">
            <AppLink
              href={o.href}
              replace
              scroll={false}
              aria-current={o.isCurrent ? "true" : undefined}
              className={
                row
                  ? "kui-seg-item kui-site-set-seg"
                  : "kui-filter-line kui-site-set-line"
              }
              data-selected={row && o.isCurrent ? "true" : undefined}
            >
              {o.swatch && (
                <span
                  className="kui-site-set-swatch"
                  style={{ background: o.swatch }}
                  aria-hidden="true"
                />
              )}
              <span className="kui-site-set-text">{o.label}</span>
            </AppLink>
          </li>
        ))}
      </ul>
      {group.detail && (
        <span className="kui-site-set-detail">{group.detail}</span>
      )}
    </div>
  )
}

/** 설정 묶음 본문 — 팝오버 안과 드로어 안이 같다 */
export function SiteSettingsBody({
  settings,
}: {
  settings: SiteFrameSettings
}) {
  return (
    <div className="kui-site-set" data-slot="site-settings">
      {settings.description && (
        <p className="kui-site-set-scope">{settings.description}</p>
      )}
      {settings.groups.map((g) => (
        <Group key={g.label} group={g} />
      ))}
      {(settings.reset || settings.note) && (
        <div className="kui-site-set-foot">
          {settings.note && (
            <span className="kui-site-set-note">{settings.note}</span>
          )}
          {settings.reset && (
            <AppLink
              href={settings.reset.href}
              replace
              scroll={false}
              className="kui-text-link"
              data-variant="sub"
              data-slot="site-settings-reset"
            >
              {settings.reset.label}
            </AppLink>
          )}
        </div>
      )}
    </div>
  )
}

/** 헤더의 설정 버튼 + 팝오버 */
export function SiteSettingsButton({
  settings,
}: {
  settings: SiteFrameSettings
}) {
  return (
    <Popover
      placement="bottom end"
      title={settings.label}
      trigger={
        <IconButton
          variant="ghost"
          label={settings.label}
          icon={<SlidersHorizontal size={20} />}
          data-slot="site-settings-open"
        />
      }
    >
      <SiteSettingsBody settings={settings} />
    </Popover>
  )
}
