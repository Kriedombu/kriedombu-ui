"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Moon, Sun } from "lucide-react";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { Button } from "./Button.js";
import { IconButton } from "./IconButton.js";
import { IconLabel } from "./IconLabel.js";
import { useMode } from "./use-mode.js";
/** 해 · 달을 둘 다 그리고 <html data-theme>로 하나만 보인다 — 붙기 전 첫 그림부터 맞다. 조절되면 그 값의 것 하나 */
function ToggleIcon({ only }) {
    return (_jsxs("span", { className: "kui-mode-icon", "data-fixed": only ? "" : undefined, children: [only !== "dark" && _jsx(Moon, { size: 16, "data-when": "light" }), only !== "light" && _jsx(Sun, { size: 16, "data-when": "dark" })] }));
}
/** 라이트 ↔ 다크. 시스템으로 돌아가는 길은 ThemeMenu에 */
export function ThemeToggle({ variant = "text", mode, onModeChange, ...rest }) {
    const copy = useCopy();
    const { theme, isControlled, setMode } = useMode({ mode, onModeChange });
    const label = theme === "dark" ? copy.theme.toLight : copy.theme.toDark;
    const icon = _jsx(ToggleIcon, { only: isControlled ? theme : undefined });
    const toggle = () => setMode(theme === "dark" ? "light" : "dark");
    const common = { ...domProps(rest), "data-slot": "theme-toggle" };
    if (variant === "icon")
        return _jsx(IconButton, { ...common, label: label, icon: icon, onPress: toggle });
    if (variant === "row")
        return (_jsx(Button, { ...common, "data-row": "", variant: "ghost", fullWidth: true, startIcon: icon, onPress: toggle, children: label }));
    const shown = (text) => _jsx(IconLabel, { icon: icon, children: text });
    return (_jsx(Button, { ...common, variant: "outline", labels: [shown(copy.theme.toDark), shown(copy.theme.toLight)], onPress: toggle, children: shown(label) }));
}
