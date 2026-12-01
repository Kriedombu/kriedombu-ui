/** id · data-* · aria-*만 골라 낸다 */
export function domProps(props) {
    const out = {};
    for (const [k, v] of Object.entries(props))
        if (k === "id" || k.startsWith("data-") || k.startsWith("aria-"))
            out[k] = v;
    return out;
}
