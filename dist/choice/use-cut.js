import { useEffect, useState } from "react";
import { observeSize } from "../core/observe-size.js";
/** 한 줄 글이 잘렸는지 측정한다 — 잘렸을 때만 툴팁(05 30-1). 포커스를 받는 것이 글을 감싼 버튼이라 Truncate를 쓰지 못한다 */
export function useCut(text) {
    // react-aria의 목록은 글을 다른 나무에서 늦게 그린다 — 붙는 순간을 상태로 안다
    const [el, setEl] = useState(null);
    const [isCut, setCut] = useState(false);
    useEffect(() => {
        if (!el)
            return;
        const measure = () => setCut(el.scrollWidth > el.clientWidth + 1);
        measure();
        const stop = observeSize(el, measure);
        // 글꼴이 늦게 와도 다시 측정한다
        void document.fonts?.ready.then(measure);
        return stop;
    }, [el, text]);
    return [setEl, isCut];
}
