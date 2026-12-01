import { useEffect, useState } from "react";
/** 한 줄 글이 잘렸는지 잰다 — 잘렸을 때만 풍선(05 30-1). 초점을 받는 것이 글을 감싼 단추라 Truncate를 쓰지 못한다 */
export function useCut(text) {
    // react-aria의 목록은 글을 다른 나무에서 늦게 그린다 — 붙는 순간을 상태로 안다
    const [el, setEl] = useState(null);
    const [isCut, setCut] = useState(false);
    useEffect(() => {
        if (!el)
            return;
        const measure = () => setCut(el.scrollWidth > el.clientWidth + 1);
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(el);
        // 글꼴이 늦게 와도 다시 잰다
        void document.fonts?.ready.then(measure);
        return () => ro.disconnect();
    }, [el, text]);
    return [setEl, isCut];
}
