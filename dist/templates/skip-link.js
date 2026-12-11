"use client";
import { jsx as _jsx } from "react/jsx-runtime";
// 본문 바로 가기 — 틀의 첫 초점. 초점 전에는 감춘 글과 같은 자리(그림 그대로) · 초점을 받으면 왼쪽 위에 보인다.
// 랜드마크로 2.4.1은 충족되나 키보드만 쓰는 사람은 랜드마크로 건너뛸 수 없다(결정 174 D4 · WCAG 2.4.1 G1 · GOV.UK skip link)
import { useCopy } from "../copy/copy-context.js";
export function SkipLink() {
    const copy = useCopy();
    return (_jsx("a", { href: "#main", "data-slot": "skip-link", className: "kui-skip-link", children: copy.nav.skip }));
}
