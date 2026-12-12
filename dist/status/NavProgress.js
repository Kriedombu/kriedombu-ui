"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
// 72 이동 막대 — 대런 웹 nav-progress.tsx + 어드민의 useNavBusy. 앱 뿌리에 하나
// 같은 사이트 링크를 문서 잡기 단계에서 본다(앱 링크가 bubble에서 preventDefault하므로). 150ms 뒤 보이고, 주소가 바뀌면 바로, 15초면 거둔다
// 떠날 때 안내(61)가 묻는 동안은 숨기고, 「계속 입력」이면 누른 이동을 지우고, 「떠나기」면 시간을 처음부터 센다(W2 D2 100 — 머문 뒤 15초 돌았다)
import { useEffect, useState } from "react";
import { watchLeaveSteps } from "../behavior/leave-guard-store.js";
import { useNavBusyCount } from "../behavior/nav-busy.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { useRenderState } from "../core/render-state.js";
const DELAY = 150;
const GIVE_UP = 15_000;
const next = (go, last) => go ? { run: go.run, again: go.again + 1 } : { run: last + 1, again: 0 };
/** 누른 때부터 — 150ms 뒤 켜지고 15초 뒤 거둔다 */
function useShown(go) {
    const [late, setLate] = useState(0);
    const [over, setOver] = useState("");
    const run = go?.run;
    const key = go ? `${go.run}:${go.again}` : "";
    useEffect(() => {
        if (run === undefined)
            return;
        const show = setTimeout(() => setLate(run), DELAY);
        return () => clearTimeout(show);
    }, [run]);
    useEffect(() => {
        if (!key)
            return;
        const stop = setTimeout(() => setOver(key), GIVE_UP);
        return () => clearTimeout(stop);
    }, [key]);
    return run !== undefined && late === run && over !== key;
}
/** 쪽 열쇠 — 해시는 보지 않는다 */
const pageOf = (u) => {
    const q = new URLSearchParams(u.search).toString();
    return q ? `${u.pathname}?${q}` : u.pathname;
};
/** @root 앱 뿌리에 한 번 — currentKey(지금 주소)를 받으므로 클라이언트 컴포넌트에서. 없으면 useNavBusy가 아무것도 보이지 않는다(docs/getting-started.md 5절 · check:usage ⑪) */
export function NavProgress({ currentKey, ...rest }) {
    const copy = useCopy();
    const busy = useNavBusyCount();
    const [link, setLink] = useRenderState({
        go: null,
        last: 0,
    });
    const [list, setList] = useState({
        go: null,
        last: 0,
        busy: 0,
    });
    // 옮겨졌다 — 누른 것을 지운다. 남기면 15초 안에 뒤로 가기로 돌아왔을 때 요청 없이 돈다(대런 웹 사람 손 시험 ⑦)
    const [seen, setSeen] = useState(currentKey);
    if (seen !== currentKey) {
        setSeen(currentKey);
        if (link.go)
            setLink({ ...link, go: null });
    }
    if (list.busy !== busy) {
        const go = busy === 0 ? null : busy > list.busy ? next(list.go, list.last) : list.go;
        setList({ go, last: go?.run ?? list.last, busy });
    }
    useEffect(() => {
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
            if (a.getAttribute("aria-disabled") === "true")
                return;
            const url = new URL(a.href, location.href);
            if (url.origin !== location.origin)
                return;
            if (pageOf(url) === pageOf(location))
                return;
            setLink((v) => {
                const go = next(v.go, v.last);
                return { go, last: go?.run ?? v.last };
            });
        };
        // 뒤로 · 앞으로 가기는 누른 이동을 앞선다 — 지운다. 주소가 바뀐 그림이 그려지기 전에 뒤로 가면(느린 기계 · 웹킷은 주소 바꿈과 뒤로가 한 번에 그려짐)
        // currentKey가 누르기 전 값 그대로라 위의 「옮겨졌다」가 돌지 않고 막대가 15초 돌았다(스팀덱 리눅스 웹킷 2026-12-03)
        // link는 useRenderState — 주소가 바뀐 전환 그리기가 「옮겨졌다」로 go를 지운 채 뒤로 가기에 끊기면, useState는 그 버려진 값과 비교해
        // 이 지움을 삼켰다(뿌리 예약 0 · 15초 뒤 다른 갱신 때에야 반영 — 스팀덱 리눅스 firefox 30벌 중 2-6 · 2026-12-06 결정 154. 사건 밖으로 미룬 결정 153은 효과 없어 걷음)
        const onPop = () => setLink((v) => (v.go ? { ...v, go: null } : v));
        document.addEventListener("click", onClick, true);
        window.addEventListener("popstate", onPop);
        return () => {
            document.removeEventListener("click", onClick, true);
            window.removeEventListener("popstate", onPop);
        };
    }, [setLink]);
    // 메뉴 항목의 이동은 react-aria가 누름 뒤에 부르고 안내는 그 뒤에 묻는다 — 이 잡기 단계는 이미 누른 것으로 셌다
    const [asked, setAsked] = useState(false);
    useEffect(() => watchLeaveSteps((step) => {
        setAsked(step === "ask");
        if (step === "stay")
            setLink((v) => ({ ...v, go: null }));
        else if (step === "go")
            setLink((v) => (v.go ? { ...v, go: next(v.go, v.last) } : v));
    }), [setLink]);
    const isLink = useShown(link.go);
    const isList = useShown(list.go);
    const moving = (isLink || isList) && !asked;
    return (_jsxs(_Fragment, { children: [_jsx("div", { role: "status", "data-slot": "nav-progress-status", className: "kui-sr-only", children: moving ? copy.nav.loading : "" }), moving && (_jsx("div", { ...domProps(rest, "nav-progress"), "data-print-hide": "", "aria-hidden": "true", className: "kui-nav-progress", children: _jsx("i", { className: "kui-nav-progress-bar" }) }))] }));
}
