import { type ReactNode } from "react";
/**
 * Next 앱의 루트에 한 번 — 링크 · 이동 · 이탈 확인을 Next 라우터로 잇는다
 * @root 앱 루트에 한 번 — docs/getting-started.md 섹션 5(check:usage ⑪)
 */
export declare function NextRouter({ children, locale, timeZone, }: {
    children: ReactNode;
    locale?: string;
    timeZone?: string;
}): import("react").JSX.Element;
