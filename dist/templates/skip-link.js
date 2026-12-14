"use client";
import { jsx as _jsx } from "react/jsx-runtime";
// 본문 건너뛰기 링크 — 템플릿의 첫 포커스. 포커스 전에는 시각적으로 숨긴 텍스트와 같은 위치(그림 그대로) · 포커스를 받으면 왼쪽 위에 보인다.
// 랜드마크로 2.4.1은 충족되나 키보드만 쓰는 사람은 랜드마크로 건너뛸 수 없다(WCAG 2.4.1 G1 · GOV.UK skip link)
import { useCopy } from "../copy/copy-context.js";
export function SkipLink() {
    const copy = useCopy();
    return (_jsx("a", { href: "#main", "data-slot": "skip-link", className: "kui-skip-link", children: copy.nav.skip }));
}
