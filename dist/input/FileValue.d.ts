import type { ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type FileValueProps = DomProps & {
    /** 파일 이름 — 없으면 「파일 없음」 형태 */
    name?: string;
    /** 앱이 만든 크기 글(240KB) */
    size?: string;
    /** 볼 권한이 없는 때 — 버튼을 그리지 않는다 */
    isLocked?: boolean;
    /** 새 탭 · 내려받기 · 교체(ButtonLink · Button). 이름이 없으면 등록 버튼 */
    actions?: ReactNode;
};
export declare function FileValue({ name, size, isLocked, actions, ...rest }: FileValueProps): import("react").JSX.Element;
