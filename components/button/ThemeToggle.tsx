"use client"

import { Moon, Sun } from "lucide-react"

import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { Button } from "./Button.tsx"
import { IconButton } from "./IconButton.tsx"
import { IconLabel } from "./IconLabel.tsx"
import { useMode, type ModeProps } from "./use-mode.ts"

export type ThemeToggleProps = DomProps &
  ModeProps & {
    /** text 글 단추 · icon 그림만 · row 서랍과 메뉴의 한 줄 */
    variant?: "text" | "icon" | "row"
  }

/** 해 · 달을 둘 다 그리고 <html data-theme>로 하나만 보인다 — 붙기 전 첫 그림부터 맞다. 조절되면 그 값의 것 하나 */
function ToggleIcon({ only }: { only?: "light" | "dark" }) {
  return (
    <span className="kui-mode-icon" data-fixed={only ? "" : undefined}>
      {only !== "dark" && <Moon size={16} data-when="light" />}
      {only !== "light" && <Sun size={16} data-when="dark" />}
    </span>
  )
}

/** 라이트 ↔ 다크. 시스템으로 돌아가는 길은 ThemeMenu에 */
export function ThemeToggle({
  variant = "text",
  mode,
  onModeChange,
  ...rest
}: ThemeToggleProps) {
  const copy = useCopy()
  const { theme, isControlled, setMode } = useMode({ mode, onModeChange })
  const label = theme === "dark" ? copy.theme.toLight : copy.theme.toDark
  const icon = <ToggleIcon only={isControlled ? theme : undefined} />
  const toggle = () => setMode(theme === "dark" ? "light" : "dark")
  const common = { ...domProps(rest), "data-slot": "theme-toggle" }
  if (variant === "icon")
    return <IconButton {...common} label={label} icon={icon} onPress={toggle} />
  if (variant === "row")
    return (
      <Button
        {...common}
        data-row=""
        variant="ghost"
        fullWidth
        startIcon={icon}
        onPress={toggle}
      >
        {label}
      </Button>
    )
  const shown = (text: string) => <IconLabel icon={icon}>{text}</IconLabel>
  return (
    <Button
      {...common}
      variant="outline"
      labels={[shown(copy.theme.toDark), shown(copy.theme.toLight)]}
      onPress={toggle}
    >
      {shown(label)}
    </Button>
  )
}
