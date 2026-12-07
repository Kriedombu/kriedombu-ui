/** 그림 틀 비율 — 세로는 격자 → 카드 → 1:1, 가로는 카드 → 1:1(격자를 따르지 않음) */
export function frameRatio({ orientation, grid, card, legacy, }) {
    const own = card ?? legacy;
    if (orientation === "vertical")
        return grid ?? own ?? "1:1";
    return own ?? "1:1";
}
/** 격자 안 세로 카드가 격자와 다른 비율을 적었을 때의 개발 경고 — 없으면 null */
export function gridRatioWarning({ orientation, grid, card, legacy, }) {
    const own = card ?? legacy;
    if (orientation !== "vertical" || !grid || !own || own === grid)
        return null;
    return `ProductCard: 비율 「${own}」이 격자 비율 「${grid}」과 다릅니다 — 격자 안에서는 CardGrid photoRatio로 고릅니다(격자가 이김 · 한 격자에 비율 하나)`;
}
/** 세로 틀에 넣은 그림의 제 비율이 틀과 다를 때의 개발 경고 — 없으면 null. inner는 안 비율 틀(110 · 89)의 data-ratio */
export function mediaRatioWarning(frame, inner) {
    if (!inner || inner === "fill" || inner === frame)
        return null;
    return `ProductCard: 넣은 그림(media)의 비율 「${inner}」이 그림 틀 비율 「${frame}」과 다릅니다 — 틀이 이깁니다(그림이 틀을 채움 · 사진은 fit대로). 그림 비율을 틀에 맞추거나 CardGrid photoRatio(격자 밖은 카드 ratio)로 틀을 고릅니다`;
}
