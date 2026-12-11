"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 검색 선택(명세 32) — 원본 대런 어드민 form-fields.tsx SearchSelectInput(동작 여섯 그대로). 누르면 비고 모든 보기, 안 치고 닫으면 고른 이름
import { ComboBox as HeroComboBox, Input, ListBox } from "@heroui/react";
import { Check, X } from "lucide-react";
import { useContext, useEffect, useId, useLayoutEffect, useRef, useState, } from "react";
import { ComboBoxStateContext } from "react-aria-components";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { useScopeAttrs } from "../core/scope.js";
import { assertField, FieldLabel, FieldNote } from "../input/field-parts.js";
import { EmptyValue } from "../text/Num.js";
import { splitField } from "./choice-field.js";
import { useControlled } from "./use-controlled.js";
import { useRenderState } from "../core/render-state.js";
export function ComboBox({ options, value, defaultValue, onChange, emptyValue = "", emptyText, placeholder, ...field }) {
    assertField(field, "ComboBox");
    const copy = useCopy();
    const scope = useScopeAttrs();
    const f = splitField(field);
    const id = useId();
    const [picked, setPicked] = useControlled(value, defaultValue ?? emptyValue, onChange);
    const option = options.find((o) => o.value === picked);
    const labelOf = (v) => options.find((o) => o.value === v)?.label ?? "";
    const [input, setInput] = useRenderState(option?.label ?? "");
    const [isOpen, setOpen] = useState(false);
    /** 사람이 칸을 비웠다(× · 쳐서 다 지움) — 닫힐 때 emptyValue로 */
    const [cleared, setCleared] = useState(false);
    const [seen, setSeen] = useState(picked);
    // 닫히며 글을 되돌리면 react-aria가 친 글로 보고 다시 연다(Esc · 맞는 보기 없는 Enter) — 그 한 번만 열지 않게
    const [quiet, setQuiet] = useState(false);
    useEffect(() => {
        if (!quiet)
            return;
        // react-aria의 효과(자식)가 먼저 돈 뒤 바로 푼다 — 그림 틀을 기다리면 곧장 다시 들어온 초점에 안 열린다
        let live = true;
        queueMicrotask(() => live && setQuiet(false));
        return () => {
            live = false;
        };
    }, [quiet]);
    const inputRef = useRef(null);
    // × 뒤 칸에 초점 — 판을 열지 않는 차례(quiet)가 그려진 뒤에 준다. 누름 안에서 바로 주면 비운 글(입력 바뀜)로 판이 열리고
    // 값이 바뀌어 react-stately가 곧 닫아 목록이 네 틀 번쩍이고(그 사이 판이 칸 옆 엉뚱한 자리) 쪽이 밀렸다(W2 D2 32)
    const refocus = useRef(false);
    useLayoutEffect(() => {
        if (!refocus.current)
            return;
        refocus.current = false;
        inputRef.current?.focus();
    });
    // 붙기 전에 친 글(05 20-5) — 칸에 머물러 있으면 그 글을 받아 거르고, react-aria가 놓친 초점을 다시 주어 판을 연다.
    // 이미 떠났으면 닫힌 것과 같다 — 비웠으면 emptyValue(④), 아니면 고른 이름(③). 값을 고르지 않았으므로 onChange는 ④에서만
    // 누르면 모든 보기(UC-32-01) — 초점만으로는 열지 않는다(결정 182: 열린 동안 react-aria가 칸 · 판 밖을 aria-hidden으로 감춰
    // VoiceOver 커서가 칸에 닿기만 해도 판 안에 갇혔다 — HeroUI 기본 menuTrigger "focus" · react-spectrum #4937)
    const openAll = useRef(null);
    const took = useRef(false);
    useLayoutEffect(() => {
        if (took.current)
            return;
        took.current = true;
        const el = inputRef.current;
        if (!el || f.isLocked || f.isDisabled || el.value === input)
            return;
        const dom = el.value;
        if (document.activeElement === el) {
            el.blur();
            el.focus({ preventScroll: true });
            setInput(dom);
            setCleared(!dom.trim());
        }
        else if (!dom.trim() && picked !== emptyValue) {
            setInput(labelOf(emptyValue));
            setPicked(emptyValue);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    // 바깥 값이 바뀌면 입력 글도 그 이름으로 — 판이 열린 동안은 그대로
    if (seen !== picked) {
        setSeen(picked);
        if (!isOpen)
            setInput(option?.label ?? "");
    }
    if (process.env.NODE_ENV !== "production" && picked !== emptyValue && !option)
        console.warn(`ComboBox: 값 「${picked}」이 보기에 없습니다`);
    const term = input.trim().toLowerCase();
    const digits = term.replace(/[^0-9]/g, "");
    const shown = !term || term === option?.label.toLowerCase()
        ? options
        : options.filter((o) => o.label.toLowerCase().includes(term) ||
            (digits.length >= 3 &&
                (o.help ?? "").replace(/[^0-9]/g, "").includes(digits)));
    const name = typeof f.label === "string"
        ? f.label
        : String(f.rest["aria-label"] ?? "");
    const canClear = picked !== emptyValue && !f.isLocked && !f.isDisabled;
    // 읽기 전용 — 입력 칸 대신 이름표 + 값 글(결정 182 B6). readonly 콤보 입력은 NVDA가 「편집 가능」으로 읽는다(Chromium이 readonly
    // 입력도 편집 가능으로 넘기고 NVDA는 콤보상자의 읽기 전용을 버림 — aria-readonly도 효과 없음). 폼 값은 숨은 입력
    if (f.isReadOnly) {
        const { "aria-label": aria, ...rest } = f.rest;
        // 오류도 이름에 — 입력 칸이 없어 aria-invalid를 걸 곳이 없다(고르기 결정 174 B1과 같은 꼴 · NVDA 4차 「입력 오류」 빠짐)
        const said = [copy.select.readOnly, f.isInvalid && copy.select.invalid]
            .filter(Boolean)
            .join(" ");
        return (_jsxs("div", { ...domProps(rest, "combo-box"), ...f.state, className: "kui-combo-box", children: [f.label ? (_jsx(FieldLabel, { ...f.labelProps, said: said })) : (_jsx("span", { className: "kui-sr-only", children: `${String(aria ?? "")} ${said}` })), _jsx("p", { className: "kui-combo-value", children: option ? option.label : _jsx(EmptyValue, {}) }), f.name && (_jsx("input", { type: "hidden", name: f.name, form: f.form, value: picked })), _jsx(FieldNote, { ...f.noteProps, id: `${id}note`, inset: false })] }));
    }
    return (_jsxs(HeroComboBox, { ...domProps(f.rest, "combo-box"), ...f.state, className: "kui-combo-box", items: shown, selectedKey: picked || null, inputValue: input, onInputChange: (v) => {
            if (!f.isLocked)
                setInput(v);
        }, onSelectionChange: (k) => {
            if (k == null)
                return;
            // 비운 채 닫힐 때 react-aria가 옛 값을 다시 고르는 것은 받지 않는다
            if (cleared && String(k) === picked && picked !== emptyValue)
                return;
            setCleared(false);
            setInput(labelOf(String(k)));
            setPicked(String(k));
        }, onOpenChange: (o) => {
            setOpen(o);
            if (o)
                return;
            setQuiet(true);
            // 닫힐 때 — 사람이 비웠으면 emptyValue, 아니면 지금 고른 이름으로 되돌린다
            if (cleared && !input.trim()) {
                setInput(labelOf(emptyValue));
                setPicked(emptyValue);
            }
            else
                setInput(option?.label ?? "");
            setCleared(false);
        }, allowsEmptyCollection: true, menuTrigger: quiet ? "manual" : "input", name: f.name, form: f.form, isRequired: f.isRequired, isInvalid: f.isInvalid, isDisabled: f.isDisabled, isReadOnly: f.isLocked, validationBehavior: "aria", children: [_jsx(FieldLabel, { ...f.labelProps }), _jsx(OpenOnPress, { openRef: openAll }), _jsxs(HeroComboBox.InputGroup, { className: "kui-combo-field", children: [_jsx(Input, { ref: inputRef, "data-focus-target": "", className: "kui-combo-input", placeholder: option?.label || placeholder, 
                        // 누르면(포인터) 칸을 비워 모든 보기를 보인다. 키보드로 들어오면 열지도 비우지도 않는다(결정 182)
                        onPointerDown: () => {
                            if (!isOpen && !f.isLocked && !f.isDisabled)
                                setInput("");
                        }, onClick: () => {
                            if (!f.isLocked && !f.isDisabled)
                                openAll.current?.();
                        }, onInput: (e) => setCleared(!e.currentTarget.value.trim()) }), canClear && (
                    // 맨 button — react-aria Button은 ComboBox 안에서 두 번째 열기 단추가 된다(대런 실측)
                    _jsx("button", { type: "button", className: "kui-combo-clear", "aria-label": copy.combo.clear(name), onClick: () => {
                            setCleared(true);
                            setInput("");
                            setPicked(emptyValue);
                            setQuiet(true);
                            refocus.current = true;
                        }, children: _jsx(X, { "aria-hidden": "true", size: 16 }) })), _jsx("span", { id: `${id}open`, hidden: true, children: copy.combo.open(name) }), _jsx(HeroComboBox.Trigger, { className: "kui-combo-trigger", "aria-label": copy.combo.open(name), "aria-labelledby": `${id}open` })] }), _jsx(FieldNote, { ...f.noteProps }), _jsx(HeroComboBox.Popover, { ...scope, className: "kui-list-panel", children: _jsx(ListBox, { className: "kui-list", renderEmptyState: () => (_jsx("p", { className: "kui-list-none", role: "status", children: options.length
                            ? (emptyText ?? copy.combo.empty)
                            : copy.select.empty })), children: (o) => (_jsxs(ListBox.Item, { id: o.value, textValue: o.label, className: "kui-option", children: [_jsxs("span", { className: "kui-option-text", children: [_jsx("span", { children: o.label }), o.help && _jsx("span", { className: "kui-option-help", children: o.help })] }), _jsx(Check, { className: "kui-option-check", size: 16, "aria-hidden": "true" })] })) }) })] }));
}
/** 판 상태를 바깥 누름 처리에 넘긴다 — ComboBox 안에서만 react-aria 상태 문맥이 있다(select-base의 SelectStateContext와 같은 길) */
function OpenOnPress({ openRef, }) {
    const state = useContext(ComboBoxStateContext);
    useLayoutEffect(() => {
        openRef.current = state ? () => state.open(null, "manual") : null;
    });
    return null;
}
