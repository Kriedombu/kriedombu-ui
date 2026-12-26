"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
// 툴팁(명세 63) — react-aria Tooltip에 상태 컨텍스트를 직접 준다(대런 어드민 shell/side-panel.tsx useRailTip). 감싼 요소에 겹을 더하지 않는다
// 하나가 열릴 때 앞의 것은 애니메이션 없이 바로 치운다
import { cloneElement, useCallback, useEffect, useId, useLayoutEffect, useRef, useState, } from "react";
import { Tooltip as AriaTooltip, TooltipTriggerStateContext, } from "react-aria-components";
import { useScopeAttrs } from "../core/scope.js";
let active = null;
/** 툴팁으로 옮겨 가는 사이(위아래 틈) 닫지 않고 기다리는 때(ms) — WCAG 1.4.13 */
const GRACE_MS = 100;
/** 모달 밖이 되어 가려졌나 — 모달(Drawer · Dialog)이 열리면 React Aria가 그 밖을 inert · aria-hidden으로 만든다(ariaHideOutside) */
const covered = (el) => !!el?.closest('[inert], [aria-hidden="true"]');
/** 툴팁 요소를 낭독 트리에서 뺀다 — 콜백 ref(그려질 때 한 번) */
const hideFromReaders = (el) => {
    el?.setAttribute("aria-hidden", "true");
};
export function Tooltip({ content, children, placement = "top", offset = 3, delay = 200, describes = true, isDisabled = false, opensOnTouch = false, }) {
    const id = useId();
    const scope = useScopeAttrs();
    const anchor = useRef(null);
    const trigger = useRef(null);
    const timer = useRef(null);
    /** 포커스로 미뤄 둔 열기(두 프레임) — 닫힘(포커스 떠남 · Esc · 클릭)이 지운다. 안 지우면 Esc로 닫은 뒤 앞 포커스의 열기가 다시 연다(79 stepper · 부하 40회에 1) */
    const frame = useRef(0);
    const [isOpen, setOpen] = useState(false);
    const [skip, setSkip] = useState(false);
    const self = useRef(() => { });
    const stop = useCallback(() => {
        if (timer.current)
            clearTimeout(timer.current);
        timer.current = null;
        if (frame.current)
            cancelAnimationFrame(frame.current);
        frame.current = 0;
    }, []);
    const open = useCallback(() => {
        stop();
        if (!anchor.current?.firstElementChild)
            return;
        trigger.current = anchor.current.firstElementChild;
        if (active && active !== self.current)
            active();
        active = self.current;
        setSkip(false);
        setOpen(true);
    }, [stop]);
    const close = useCallback(() => {
        stop();
        setOpen(false);
    }, [stop]);
    const leave = useCallback(() => {
        stop();
        timer.current = setTimeout(close, GRACE_MS);
    }, [stop, close]);
    /**
     * 키보드 포커스로 열기 — 포커스가 건 스크롤이 지난 뒤(두 번째 프레임)에 연다. 그 사이의 닫힘은 이 열기를 지운다(stop).
     * 「두 프레임이면 스크롤이 끝난다」는 가정이 아니다 — 연 뒤에 온 스크롤로 닫히면 scrolled가 다시 호출한다(UC-63-06 「닫혀 버리지 않음」)
     */
    const openByFocus = useCallback((el, { inView = false } = {}) => {
        stop();
        frame.current = requestAnimationFrame(() => {
            frame.current = requestAnimationFrame(() => {
                frame.current = 0;
                if (!el.contains(document.activeElement))
                    return;
                // 스크롤 뒤 다시 열기는 트리거가 화면 안일 때만 — 휠로 화면 밖까지 굴린 것은 닫힌 채로
                if (inView) {
                    const r = el.getBoundingClientRect();
                    if (r.bottom <= 0 ||
                        r.right <= 0 ||
                        r.top >= window.innerHeight ||
                        r.left >= window.innerWidth)
                        return;
                }
                open();
            });
        });
    }, [stop, open]);
    /**
     * 열린 동안 트리거 둘레의 스크롤 — react-aria useCloseOnScroll이 호출한다(트리거의 조상이면 어떤 스크롤이든 · 연 뒤부터 들음).
     * 키보드 포커스가 아직 트리거에 있으면 닫았다가 스크롤이 지난 뒤 그 위치에 다시 연다 — 부하 걸린 리눅스 webkit에서 포커스가 건
     * 문서 스크롤이 두 프레임 뒤에 와 열린 툴팁이 닫힌 채 남았다(게이트 9fd15b84e36d tooltip UC-63-10).
     * 마우스로 연 것 · 포커스가 떠난 것 · 트리거가 화면 밖으로 간 것은 그대로 닫는다
     */
    const scrolled = useCallback(() => {
        const el = trigger.current;
        const at = document.activeElement;
        close();
        if (el && at && el.contains(at) && at.matches(":focus-visible"))
            openByFocus(el, { inView: true });
    }, [close, openByFocus]);
    useEffect(() => {
        const me = () => {
            stop();
            setSkip(true);
            setOpen(false);
        };
        self.current = me;
        return () => {
            if (active === me)
                active = null;
            stop();
        };
    }, [stop]);
    const shown = isOpen && !isDisabled;
    // Esc는 툴팁만 닫는다 — 아래 다이얼로그로 전달하지 않는다. 마우스로 열려 포커스가 다른 곳에 있어도 닫힌다(WCAG 1.4.13).
    // 그리기 전에 건다(useLayoutEffect) — 툴팁이 보인 그때 누른 Esc도 닫는다(useEffect는 그린 뒤라 그 사이의 Esc를 놓친다)
    // 연 요소가 모달 밖이 되면(마우스를 올린 채 단축키 · 프로그램으로 Drawer를 엶) 곧바로 닫는다 — 닫힘 기다림(GRACE_MS) 동안 모달 위에 남아
    // 모달의 첫 Esc를 가로채지 않게. 가려진 동안 온 Esc는 가로채지 않는다(모달의 Esc다)
    useLayoutEffect(() => {
        if (!shown)
            return;
        const onKey = (e) => {
            if (e.key !== "Escape" || covered(trigger.current))
                return;
            e.stopPropagation();
            close();
        };
        document.addEventListener("keydown", onKey, true);
        const watch = new MutationObserver(() => {
            if (covered(trigger.current))
                close();
        });
        watch.observe(document.body, {
            subtree: true,
            attributes: true,
            attributeFilter: ["inert", "aria-hidden"],
        });
        return () => {
            document.removeEventListener("keydown", onKey, true);
            watch.disconnect();
        };
    }, [shown, close]);
    const child = describes && shown
        ? cloneElement(children, {
            "aria-describedby": [children.props["aria-describedby"], id]
                .filter(Boolean)
                .join(" "),
        })
        : children;
    return (_jsxs(_Fragment, { children: [_jsx("span", { ref: anchor, className: "kui-tip-anchor", onPointerOver: (e) => {
                    if (e.pointerType === "touch" || isDisabled)
                        return;
                    stop();
                    if (isOpen)
                        return;
                    if (delay <= 0)
                        open();
                    else
                        timer.current = setTimeout(open, delay);
                }, onPointerOut: (e) => {
                    if (e.relatedTarget instanceof Node &&
                        e.currentTarget.contains(e.relatedTarget))
                        return;
                    // 툴팁 위로 옮기면 닫지 않는다 — 툴팁의 올림이 기다림을 멈춘다
                    leave();
                }, onPointerDown: (e) => {
                    if (opensOnTouch && e.pointerType === "touch")
                        open();
                    else
                        close();
                }, onFocus: (e) => {
                    if (isDisabled || !e.target.matches(":focus-visible"))
                        return;
                    openByFocus(e.target);
                }, onKeyDown: (e) => {
                    // 뜨기 전에 누른 Esc — 미뤄 둔 열기를 지운다(전달하지는 않는다 — 툴팁이 없으니 아래 다이얼로그의 Esc다)
                    if (e.key === "Escape")
                        stop();
                }, onBlur: close, children: child }), shown && (_jsx(TooltipTriggerStateContext.Provider, { value: {
                    isOpen: shown,
                    open,
                    // 스크롤(true)은 바로(포커스로 연 것은 스크롤이 지난 뒤 다시 엶 — scrolled), 툴팁에서 나간 것은 잠깐 기다린다
                    close: (now) => (now ? scrolled() : leave()),
                    shouldSkipAnimation: skip,
                }, children: _jsx(AriaTooltip, { ...scope, id, 
                    // 툴팁 글은 연 요소의 설명(aria-describedby — 직접 가리킨 숨은 요소도 설명에 든다)이거나 이름과 같은 글(describes false) —
                    // 툴팁 자체는 낭독 트리에서 뺀다(Primer Tooltip과 같음). body 끝 포털이라 빼지 않으면 랜드마크 밖 글이 된다(axe region).
                    // react-aria Tooltip은 aria-hidden 속성을 걸러 내므로(filterDOMProps) 붙은 요소에 직접 적는다
                    ref: hideFromReaders, "data-slot": "tooltip", className: "tooltip kui-tooltip", triggerRef: trigger, placement: placement, offset: offset, children: content }) }))] }));
}
