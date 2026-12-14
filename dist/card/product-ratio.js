/** 이미지 영역 비율 — 세로는 그리드 → 카드 → 1:1, 가로는 카드 → 1:1(그리드를 따르지 않음) */
export function frameRatio({ orientation, grid, card, }) {
    const own = card;
    if (orientation === "vertical")
        return grid ?? own ?? "1:1";
    return own ?? "1:1";
}
/** 그리드 안 세로 카드가 그리드와 다른 비율을 적었을 때의 개발 경고 — 없으면 null */
export function gridRatioWarning({ orientation, grid, card, }) {
    const own = card;
    if (orientation !== "vertical" || !grid || !own || own === grid)
        return null;
    return `ProductCard: 비율 「${own}」이 그리드 비율 「${grid}」과 다릅니다 — 그리드 안에서는 CardGrid photoRatio로 고릅니다(그리드가 이김 · 한 그리드에 비율 하나)`;
}
/** 세로 이미지 영역에 넣은 그림의 제 비율이 이미지 영역과 다를 때의 개발 경고 — 없으면 null. inner는 안 이미지 영역(110 · 89)의 data-ratio */
export function mediaRatioWarning(frame, inner) {
    if (!inner || inner === "fill" || inner === frame)
        return null;
    return `ProductCard: 넣은 그림(media)의 비율 「${inner}」이 이미지 영역 비율 「${frame}」과 다릅니다 — 이미지 영역이 이깁니다(그림이 이미지 영역을 채움 · 사진은 fit대로). 그림 비율을 이미지 영역에 맞추거나 CardGrid photoRatio(그리드 밖은 카드 ratio)로 이미지 영역 비율을 고릅니다`;
}
