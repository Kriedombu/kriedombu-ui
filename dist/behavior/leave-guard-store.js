"use client";
// 이탈 확인의 저장소와 훅(명세 61 · 대런 웹 kit/leave-guard.tsx). 다이얼로그는 overlay/LeaveGuard가 그린다
// 처음 바뀌면 같은 주소로 기록 항목 하나(__leaveGuard)을 더해 두고, 안내가 꺼지면 제거한다 — 그 popstate는 라우터에 전달하지 않는다
import { useEffect, useRef } from "react";
import { afterMenusClose } from "./refocus.js";
const MARK = "__leaveGuard";
const guards = new Set();
/** 더해 둔 항목 — 그 항목의 주소를 함께 둔다(화면이 옮겨졌으면 없는 것으로 본다) */
let mark = null;
let navigate = (href, mode) => mode === "replace" ? location.replace(href) : location.assign(href);
let asking = null;
/** 「계속 입력」 뒤 포커스가 갈 위치 — 누른 링크 · 마지막 필드 */
let askedFrom = null;
/** 처리 중인 다이얼로그가 있으면 뒤로 가기를 막는다(05 50-6) */
let locks = 0;
/** 다른 안내(입력 다이얼로그의 「이 창을 닫으시겠습니까?」)가 떠 있다 — 안내는 하나만 */
let holds = 0;
/** 마지막으로 포커스가 있던 필드 */
let lastField = null;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());
const steps = new Set();
const tell = (step) => steps.forEach((l) => l(step));
/** 묻는 동안(ask) · 「계속 입력」(stay) · 「떠나기」(go) — 누른 이동이 묻는 동안 멈추고, 머물면 없던 일이 된다 */
export const watchLeaveSteps = (l) => {
    steps.add(l);
    return () => {
        steps.delete(l);
    };
};
export const subscribeLeave = (l) => {
    listeners.add(l);
    return () => {
        listeners.delete(l);
    };
};
export const isAsking = () => asking !== null;
export const setNavigate = (fn) => {
    navigate = fn;
};
export const leaveOpener = () => askedFrom;
/** 바뀐 것이 있는 폼이 하나라도 있나 */
export const anyDirty = () => [...guards].some((g) => g.dirty());
const resetAll = () => guards.forEach((g) => g.reset());
const at = () => location.pathname + location.search;
const isArmed = () => {
    if (mark && mark.at !== at())
        mark = null;
    return mark !== null;
};
const onMark = () => Boolean(history.state?.[MARK]);
/** 제거하는 중 — 그동안 온 일은 제거한 뒤에 */
let walking = null;
function walkBack(then) {
    if (walking) {
        if (then)
            walking.push(then);
        return;
    }
    const m = isArmed() ? mark : null;
    mark = null;
    // 같은 화면의 해시로 옮겨 가 있으면 제거하지 않는다 — 뒤로 가면 그 해시가 풀린다
    if (!m || location.hash !== m.hash)
        return then?.();
    walking = then ? [then] : [];
    let done = false;
    const finish = () => {
        if (done)
            return;
        done = true;
        window.removeEventListener("popstate", swallow, true);
        const after = walking ?? [];
        walking = null;
        for (const fn of after)
            fn();
    };
    let restoring = false;
    const swallow = (e) => {
        e.stopImmediatePropagation();
        // 제거하는 사이 앱이 먼저 옮겼다(더한 항목에 닿음) — 앞으로 되돌린다
        if (!restoring && onMark()) {
            restoring = true;
            history.forward();
        }
        else
            finish();
    };
    window.addEventListener("popstate", swallow, true);
    history.back();
    setTimeout(finish, 1000);
}
function arm() {
    if (walking) {
        walking.push(() => {
            if (anyDirty() || locks)
                arm();
        });
        return;
    }
    if (isArmed())
        return;
    try {
        // 앞으로 가기로 남은 항목에 다시 닿아 있으면 더하지 않는다
        if (!onMark())
            history.pushState({ ...history.state, [MARK]: true }, "", location.href);
        mark = { at: at(), hash: location.hash };
    }
    catch {
        // 기록을 못 더함 — 뒤로 가기는 묻지 않는다(링크 · 새로고침은 그대로)
    }
}
function ask(go, opener) {
    asking = {
        go: () => {
            resetAll();
            go();
        },
    };
    askedFrom = opener;
    emit();
    tell("ask");
}
const active = () => {
    const a = document.activeElement;
    return a instanceof HTMLElement && a !== document.body ? a : null;
};
/** 떠나기 — 바뀐 것이 있으면 묻고, 없으면 바로. 메뉴에서 호출하면 메뉴가 다 닫힌 뒤 묻는다 */
/** 다이얼로그 없이 물으려 한 것을 한 번만 알린다 */
let warnedNoGuard = false;
export function requestLeave(go) {
    // 안내 다이얼로그가 없는 앱에서 이동이 막히지 않게 — 개발 때는 루트에 다이얼로그가 없다고 알린다
    if (anyDirty() && !listeners.size && !warnedNoGuard) {
        warnedNoGuard = true;
        if (process.env.NODE_ENV !== "production")
            console.error("kriedombu-ui: useLeaveGuard가 바뀐 것을 알렸지만 <LeaveGuard />가 없습니다. 앱 루트에 한 번 두십시오(docs/getting-started.md 섹션 5).");
    }
    if (!anyDirty() || !listeners.size)
        return go();
    // 물을 것이 정해진 때 바로 알린다 — 메뉴가 닫히기를 기다리는 동안(부하에서 150ms 넘게) 내비게이션 진행 바가 먼저 뜨지 않게
    tell("ask");
    afterMenusClose(() => 
    // 메뉴가 닫히며 포커스를 연 버튼으로 돌려준 다음
    requestAnimationFrame(() => ask(go, active() ?? lastField)));
}
/** 앱 안 이동 — 더해 둔 기록 항목 위면 replace */
export function leaveTo(href) {
    if (walking) {
        walking.push(() => leaveTo(href));
    }
    else if (isArmed()) {
        mark = null;
        navigate(href, "replace");
    }
    else
        navigate(href, "push");
}
/** 「계속 입력」 — 빠진 기록 항목을 다시 더한다 */
export function stayHere() {
    asking = null;
    emit();
    tell("stay");
    if (anyDirty())
        arm();
}
/** 「떠나기」 */
export function goAway() {
    const go = asking?.go;
    asking = null;
    askedFrom = null;
    emit();
    tell("go");
    go?.();
}
/** 다른 안내가 떠 있는 동안 — 뒤로 가기에 안내를 겹치지 않는다 */
export function holdAsk() {
    holds++;
    return () => {
        holds--;
    };
}
/** 처리 중인 동안 뒤로 가기를 막는다 — 다이얼로그가 켜고 끈다 */
export function lockLeave() {
    locks++;
    arm();
    const stop = watchPop();
    return () => {
        locks--;
        if (!locks && !anyDirty())
            walkBack();
        stop();
    };
}
const onPop = () => {
    // 더한 항목에 (앞으로) 닿음
    if (onMark()) {
        if (anyDirty() || locks)
            mark = { at: at(), hash: location.hash };
        return;
    }
    // 같은 화면의 해시 이동은 떠나는 것이 아니다
    if (!isArmed() || location.hash !== mark?.hash)
        return;
    mark = null;
    if (locks)
        return arm();
    if (!anyDirty())
        return history.back();
    // 안내는 하나만 — 이미 묻는 중이면 기록만 되돌린다
    if (asking || holds)
        return arm();
    const a = active();
    ask(() => {
        // 묻는 동안 앞으로 가기로 더한 항목에 닿아 있을 수 있다
        if (isArmed()) {
            mark = null;
            history.go(-2);
        }
        else
            history.back();
    }, a && isField(a) ? a : lastField);
};
let pops = 0;
function watchPop() {
    if (!pops++)
        window.addEventListener("popstate", onPop);
    return () => {
        if (!--pops)
            window.removeEventListener("popstate", onPop);
    };
}
const isField = (el) => el.matches('input, textarea, select, [contenteditable="true"], [role="combobox"], [role="spinbutton"]');
/** 링크 · 뒤로 가기를 본다 — LeaveGuard가 한 번 호출한다 */
export function watchLeave() {
    const onClick = (e) => {
        if (e.defaultPrevented ||
            e.button !== 0 ||
            e.metaKey ||
            e.ctrlKey ||
            e.shiftKey ||
            e.altKey)
            return;
        const a = e.target?.closest?.("a[href]");
        if (!(a instanceof HTMLAnchorElement))
            return;
        if ((a.target && a.target !== "_self") || a.hasAttribute("download"))
            return;
        // 메뉴 항목은 react-aria가 이동을 호출한다 — AriaRouter의 requestLeave가 묻는다
        if (a.closest('[role="menu"]'))
            return;
        const url = new URL(a.href, location.href);
        if (url.origin !== location.origin)
            return;
        // 같은 주소(해시만) — 떠나지 않는다
        if (url.pathname === location.pathname && url.search === location.search)
            return;
        const href = url.pathname + url.search + url.hash;
        if (!anyDirty()) {
            if (!isArmed())
                return;
            e.preventDefault();
            e.stopPropagation();
            leaveTo(href);
            return;
        }
        e.preventDefault();
        e.stopPropagation();
        ask(() => leaveTo(href), a);
    };
    const onFocus = (e) => {
        const el = e.target;
        if (el instanceof HTMLElement &&
            isField(el) &&
            !el.closest('[data-slot="leave-guard"]'))
            lastField = el;
    };
    window.addEventListener("click", onClick, true);
    document.addEventListener("focusin", onFocus);
    const stop = watchPop();
    return () => {
        window.removeEventListener("click", onClick, true);
        document.removeEventListener("focusin", onFocus);
        stop();
    };
}
const isText = (el) => el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement;
/** 필드 하나의 값을 글 하나로 — `initial`이면 처음 값(default*), 아니면 지금 값. 체크 · 라디오는 켜짐, 선택 필드는 고른 보기 */
function valueOf(el, initial) {
    if (el instanceof RadioNodeList)
        return [...el]
            .map((x) => (x instanceof Element ? valueOf(x, initial) : ""))
            .join("\u0001");
    if (el instanceof HTMLInputElement && /^(checkbox|radio)$/.test(el.type))
        return (initial ? el.defaultChecked : el.checked) ? "1" : "0";
    if (el instanceof HTMLSelectElement) {
        const opts = [...el.options];
        let on = opts.filter((o) => (initial ? o.defaultSelected : o.selected));
        // 처음 고른 것이 표시되지 않은 필드 — 클라이언트에서 그린 조절된 선택 필드(React가 defaultSelected를 적지 않음)은 지금 값이 처음 값
        if (initial && !on.length)
            on = opts.filter((o) => o.selected);
        return on.map((o) => o.value).join("\u0001");
    }
    return isText(el) ? (initial ? el.defaultValue : el.value) : "";
}
export function useLeaveGuard(options) {
    const { formRef, fields, isDirty } = options;
    const guard = useRef(null);
    const dirtyRef = useRef(false);
    const cleared = useRef(false);
    /** formRef 패턴 — 그린 뒤마다 바뀜을 다시 본다(입력 사건 없이 바뀌는 필드: 선택 필드 · 주소 찾기 · 앱이 넣은 값) */
    const recheck = useRef(null);
    const key = fields?.join("\n");
    useEffect(() => {
        cleared.current = false;
        const form = formRef?.current ?? null;
        const names = (key ?? "").split("\n");
        const item = (n) => (form ? form.elements.namedItem(n) : null);
        // 처음 값 — 붙을 때의 default*. 13 Field처럼 안에서 조절되는 필드는 React가 default*를 값과 함께 바꾸므로
        // 그 뒤의 default*와 견주면 늘 같다(그래서 기억한다). 하이드레이션 전 편집은 서버가 그린 default*와 달라 바뀜으로 본다(05 20-5).
        // null = 저장 · 안내 끄기 직후 — 앱이 그 뒤 그린 값을 다음 프레임에 새 처음 값으로 삼는다(그동안은 바뀜 없음)
        let base = new Map();
        const baseOf = (b, n) => {
            // 붙은 뒤 생긴 필드는 처음 본 때의 default*
            if (!b.has(n)) {
                const it = item(n);
                if (it)
                    b.set(n, valueOf(it, true));
            }
            return b.get(n);
        };
        if (form)
            names.forEach((n) => baseOf(base, n));
        let rebase = 0;
        let was = false;
        const g = {
            dirty: () => {
                if (!form)
                    return !cleared.current && dirtyRef.current;
                const b = base;
                if (!b || !form.isConnected)
                    return false;
                return names.some((n) => {
                    const it = item(n);
                    const first = baseOf(b, n);
                    return (it !== null && first !== undefined && valueOf(it, false) !== first);
                });
            },
            reset: () => {
                cleared.current = true;
                if (!form)
                    return;
                base = null;
                was = false;
                cancelAnimationFrame(rebase);
                rebase = requestAnimationFrame(() => {
                    const b = new Map();
                    for (const n of names) {
                        const it = item(n);
                        if (it)
                            b.set(n, valueOf(it, false));
                    }
                    base = b;
                });
            },
        };
        guard.current = g;
        guards.add(g);
        const onInput = (e) => {
            const t = e.target;
            if (!t?.name || !names.includes(t.name))
                return;
            cleared.current = false;
            was = g.dirty();
            if (was)
                arm();
            else if (!anyDirty())
                walkBack();
        };
        const check = () => {
            const now = g.dirty();
            if (now === was)
                return;
            was = now;
            if (now)
                arm();
            else if (!anyDirty() && !locks)
                walkBack();
        };
        recheck.current = form ? check : null;
        // 입력 사건이 없는 값(포털 패널에서 고른 선택 필드 · 주소 찾기) — 포커스가 폼으로 돌아오거나 change가 나면 다음 프레임에 다시 본다
        let later = 0;
        const soon = () => {
            cancelAnimationFrame(later);
            later = requestAnimationFrame(check);
        };
        const onUnload = (e) => {
            if (!g.dirty())
                return;
            e.preventDefault();
            e.returnValue = "";
        };
        form?.addEventListener("input", onInput);
        form?.addEventListener("change", soon);
        form?.addEventListener("focusin", soon);
        window.addEventListener("beforeunload", onUnload);
        return () => {
            guards.delete(g);
            if (guard.current === g)
                guard.current = null;
            recheck.current = null;
            cancelAnimationFrame(rebase);
            cancelAnimationFrame(later);
            form?.removeEventListener("input", onInput);
            form?.removeEventListener("change", soon);
            form?.removeEventListener("focusin", soon);
            window.removeEventListener("beforeunload", onUnload);
        };
    }, [formRef, key]);
    // formRef 패턴 — 그린 뒤마다(하이드레이션 전 편집을 이어받은 필드 · 입력 사건이 없는 값)
    useEffect(() => {
        recheck.current?.();
    });
    // 조절된 폼 — 바뀜이 켜지고 꺼질 때
    useEffect(() => {
        if (isDirty === undefined)
            return;
        dirtyRef.current = isDirty;
        if (isDirty) {
            // 저장(clear) 뒤 다시 바뀌면 다시 묻는다
            cleared.current = false;
            arm();
        }
        else if (!anyDirty())
            walkBack();
    }, [isDirty]);
    return {
        /** 저장 뒤 그 화면에 머묾 — 안내를 끄고 더해 둔 항목을 제거한다 */
        clear: () => {
            guard.current?.reset();
            if (!anyDirty())
                walkBack();
        },
        /** 안내만 끈다(문서를 새로 여는 길) */
        release: () => guard.current?.reset(),
        /** 저장 뒤 옮김(묻지 않음) */
        done: (href, mode = "push", after) => {
            guard.current?.reset();
            walkBack(() => {
                navigate(href, mode);
                after?.();
            });
        },
    };
}
