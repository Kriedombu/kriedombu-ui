import { jsx as _jsx } from "react/jsx-runtime";
import { domProps } from "../core/dom-props.js";
export function AspectRatio(props) {
    return _jsx(RatioFrame, { ...props });
}
/** 이미지 영역의 몸 — 89 Photo는 ratio="fill"(부모 높이를 채움)도 전달한다. 공개 진입점에는 없다(110은 비율 여섯만) */
export function RatioFrame({ ratio = "1:1", radius = "photo", role, frameRef, children, ...rest }) {
    return (_jsx("div", { ...domProps(rest, "aspect-ratio"), ref: frameRef, "data-ratio": ratio, "data-round": radius, role: role, className: "kui-aspect", children: children }));
}
