"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { Monitor, Moon, Sun } from "lucide-react";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { Menu } from "../overlay/Menu.js";
import { IconButton } from "./IconButton.js";
import { useMode } from "./use-mode.js";
const ICONS = { system: Monitor, light: Sun, dark: Moon };
const MODES = ["system", "light", "dark"];
/** 시스템 설정 · 라이트 · 다크 — 하나를 선택하는 메뉴. 단추 그림은 <html data-theme-mode>로 정해 첫 그림부터 맞다 */
export function ThemeMenu({ variant = "ghost", modes = MODES, mode: given, onModeChange, ...rest }) {
    const copy = useCopy();
    const { mode, isControlled, setMode } = useMode({
        mode: given,
        onModeChange,
    });
    const icon = (_jsx("span", { className: "kui-mode-icon", "data-kind": "choice", "data-fixed": isControlled ? "" : undefined, children: MODES.filter((m) => !isControlled || m === mode).map((m) => {
            const Icon = ICONS[m];
            return _jsx(Icon, { size: 16, "data-when": m }, m);
        }) }));
    return (_jsx(Menu, { label: copy.theme.label, trigger: _jsx(IconButton, { ...domProps(rest), "data-slot": "theme-menu", variant: variant, tooltip: false, label: copy.theme.current(copy.theme[mode]), icon: icon }), sections: [
            {
                id: "mode",
                selectionMode: "single",
                items: modes.map((m) => {
                    const Icon = ICONS[m];
                    return {
                        id: m,
                        label: copy.theme[m],
                        icon: _jsx(Icon, { size: 16 }),
                        isSelected: m === mode,
                    };
                }),
            },
        ], onAction: (id) => setMode(id) }));
}
