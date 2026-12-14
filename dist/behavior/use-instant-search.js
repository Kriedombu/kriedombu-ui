"use client";
// 받은 줄이 그 조건의 전부면 브라우저에서 거르고, 아니면 서버에 보낸다(명세 101 · 어드민 instant-search.ts)
// 기다림은 useSearchText가 맡는다(두 번 기다리지 않는다)
import { useState } from "react";
import { useRenderState } from "../core/render-state.js";
export function useInstantSearch({ rows, total, size, currentQ, localMatch, onServer, }) {
    const [localQ, setLocalQ] = useRenderState("");
    const [seen, setSeen] = useState(currentQ);
    if (seen !== currentQ) {
        setSeen(currentQ);
        setLocalQ("");
    }
    const complete = !currentQ && total <= size && localMatch !== null;
    const shown = complete && localQ ? rows.filter((r) => localMatch(r, localQ)) : rows;
    return {
        rows: shown,
        total: complete && localQ ? shown.length : total,
        /** 브라우저에서 거르는 중인 글(없으면 "") */
        localQ: complete ? localQ : "",
        onInput: (q) => {
            if (complete) {
                setLocalQ(q);
                return;
            }
            if (q === (currentQ ?? ""))
                return;
            onServer(q);
        },
        /** Enter · 「검색」 · 지우기 — 브라우저 거르기를 지운다(기다리던 입력 질의는 ToolbarSearch가 버린다) */
        cancel: () => {
            setLocalQ("");
        },
    };
}
/** 검색 필드 고르기 상태 — 주소의 field로 시작하고 주소가 바뀌면 따라간다. 필드만 바꿀 때는 주소에 포함하지 않는다 */
export function useSearchField(urlField, all = "all") {
    const [value, setValue] = useRenderState(urlField ?? all);
    const [seen, setSeen] = useState(urlField);
    if (seen !== urlField) {
        setSeen(urlField);
        setValue(urlField ?? all);
    }
    /** 주소 조각 — 「전체」면 뺀다 */
    const patch = (f = value) => ({ field: f === all ? null : f });
    return {
        value,
        /** 비교 함수에 전달할 필드(「전체」면 없음) */
        field: value === all ? undefined : value,
        patch,
        /** 필드를 바꿈 — 검색어(q)가 비었으면 필드만 · 있으면 그 필드로 다시 거름(go — 주소 replace) */
        change: (f, q, go) => {
            setValue(f);
            if (q)
                go({ q, ...patch(f) });
        },
    };
}
