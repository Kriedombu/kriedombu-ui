import { useState } from "react";
/** 제어됨(value) · 조절 안 됨(defaultValue) 둘 다 — 값이 같으면 알리지 않는다 */
export function useControlled(value, defaultValue, onChange) {
    const [inner, setInner] = useState(defaultValue);
    const isControlled = value !== undefined;
    const current = isControlled ? value : inner;
    const set = (v) => {
        if (Object.is(v, current))
            return;
        if (!isControlled)
            setInner(v);
        onChange?.(v);
    };
    return [current, set];
}
