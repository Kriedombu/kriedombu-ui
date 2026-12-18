import { type ReactNode } from "react";
/**
 * Next 앱의 루트에 한 번 — 링크 · 이동 · 이탈 확인을 Next 라우터로 잇는다
 * @root 앱 루트에 한 번 — docs/getting-started.md 섹션 5(check:usage ⑪)
 */
export declare function NextRouter({ children, locale, timeZone, }: {
    children: ReactNode;
    /** react-aria 날짜 · 수 서식의 언어(I18nProvider) — 기본 「ko-KR」 */
    locale?: string;
    /** 날짜 필드 달력이 「오늘」을 정하는 시간대 — 기본 「Asia/Seoul」 */
    timeZone?: string;
}): import("react").JSX.Element;
