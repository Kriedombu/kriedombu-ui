"use client"

import { Monitor, Moon, Sun } from "lucide-react"

import type { ModeChoice } from "../behavior/theme.ts"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { Menu } from "../overlay/Menu.tsx"
import { IconButton } from "./IconButton.tsx"
import { useMode, type ModeProps } from "./use-mode.ts"

export type ThemeMenuProps = DomProps &
  ModeProps & {
    variant?: "ghost" | "outline"
    /** 보일 줄 */
    modes?: readonly ModeChoice[]
  }

const ICONS = { system: Monitor, light: Sun, dark: Moon }
const MODES: readonly ModeChoice[] = ["system", "light", "dark"]

/** 시스템 설정 · 라이트 · 다크 — 하나를 선택하는 메뉴. 단추 그림은 <html data-theme-mode>로 정해 첫 그림부터 맞다 */
export function ThemeMenu({
  variant = "ghost",
  modes = MODES,
  mode: given,
  onModeChange,
  ...rest
}: ThemeMenuProps) {
  const copy = useCopy()
  const { mode, isControlled, setMode } = useMode({
    mode: given,
    onModeChange,
  })
  const icon = (
    <span
      className="kui-mode-icon"
      data-kind="choice"
      data-fixed={isControlled ? "" : undefined}
    >
      {MODES.filter((m) => !isControlled || m === mode).map((m) => {
        const Icon = ICONS[m]
        return <Icon key={m} size={16} data-when={m} />
      })}
    </span>
  )
  return (
    <Menu
      label={copy.theme.label}
      trigger={
        <IconButton
          {...domProps(rest)}
          data-slot="theme-menu"
          variant={variant}
          tooltip={false}
          label={copy.theme.current(copy.theme[mode])}
          icon={icon}
        />
      }
      sections={[
        {
          id: "mode",
          selectionMode: "single",
          items: modes.map((m) => {
            const Icon = ICONS[m]
            return {
              id: m,
              label: copy.theme[m],
              icon: <Icon size={16} />,
              isSelected: m === mode,
            }
          }),
        },
      ]}
      onAction={(id) => setMode(id as ModeChoice)}
    />
  )
}
