import { type ReactNode } from "react";
/** Next 앱의 루트에 한 번 — 링크 · 이동 · 떠날 때 안내를 Next 라우터로 잇는다 */
export declare function NextRouter({ children, locale, timeZone, }: {
    children: ReactNode;
    locale?: string;
    timeZone?: string;
}): import("react").JSX.Element;
