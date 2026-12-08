import { type CalendarDate, type Time } from "@internationalized/date";
/** 칸 값 읽기 — 「2026-11-25」 꼴만(DateField 값). 못 읽는 글은 null(어드민 form-fields.tsx:255-260) */
export declare function readDate(iso: string | null | undefined): CalendarDate | null;
/** 칸 값 읽기 — 「HH:MM」 꼴만(TimeField 값). 못 읽는 글은 null */
export declare function readTime(text: string | null | undefined): Time | null;
/** Time → 「HH:MM」 */
export declare const writeTime: (t: Time) => string;
/** 날짜 꼴 — numeric 「2026.10.12」 · monthDay 「10월 12일」 · long 「2026년 10월 12일」(G9-1) · short 「10.12」(G19-2) */
export type DateTextStyle = "numeric" | "monthDay" | "long" | "short";
/**
 * 날짜 글의 꼴(G9-1 · 2 · 4 · G19-2 · 3) — 꼴마다 받는 것을 형으로 닫는다.
 * 숫자 꼴은 요일 · 기준 날을 받지 않고, 기준 날은 월일 · 짧은 꼴만(긴 꼴은 늘 연도가 있다). 짧은 꼴은 요일을 받지 않는다(축 글)
 */
export type DateTextOptions = {
    style?: "numeric";
    weekday?: never;
    today?: never;
} | {
    style: "monthDay";
    /** 요일 「(월)」을 붙임 — 일정 · 가까운 날 · 다른 날과의 관계를 볼 때(G9-2) */
    weekday?: boolean;
    /**
     * 기준 날(ISO — 보통 앱이 서버 시각 하나로 정한 오늘). 이 날과 다른 해이면 연도를 붙인다(G9-4).
     * 주지 않거나 못 읽으면 연도를 붙이지 않는다 — 부품은 시계를 보지 않는다(DueText 관례)
     */
    today?: string | null;
} | {
    style: "long";
    /** 요일 「(월)」을 붙임(G9-2) */
    weekday?: boolean;
    today?: never;
} | {
    /**
     * 짧은 꼴 「10.12」 — 차트 축 글 · 툴팁 · 글 요약의 기간(「11.16 - 11.22」 — dateRangeText). 숫자 꼴에서 연도만 뺀 것(G19-1)
     */
    style: "short";
    weekday?: never;
    /**
     * 기준 날(ISO). 이 날과 다른 해이면 숫자 꼴 「2025.12.29」로 낸다(G19-3 — G9-4와 한 식).
     * 주지 않거나 못 읽으면 연도를 붙이지 않는다 — 부품은 시계를 보지 않는다
     */
    today?: string | null;
};
/**
 * 날짜 글. 기본은 숫자 꼴 「2026.10.12」(규칙 27), options로 월일 · 긴 꼴 · 짧은 꼴(차트 축 「10.12」) · 요일 · 기준 날.
 * 받는 값: 「2026-10-12」 · 「2026-10-12T09:05」(적힌 그대로) · 「2026-10-12T00:05:00Z」 · 「…+09:00」(서울 날짜로). 못 읽으면 빈 글
 */
export declare function dateText(value: string | null | undefined, options?: DateTextOptions): string;
/**
 * 기간 글 「2026.11.25 - 2026.11.30」 — 꼴은 dateText와 같음(짧은 꼴이면 툴팁 · 글 요약의 「11.16 - 11.22」 — G19-4 · 규칙 4.13 하이픈).
 * 한쪽만 있으면 그 쪽과 하이픈
 */
export declare function dateRangeText(from: string | null | undefined, to: string | null | undefined, options?: DateTextOptions): string;
/**
 * 날짜 + 시각 글 「2026.12.07 오전 9:05」(G9-8 — 시각은 timeText와 같은 12시간). 날짜 꼴은 dateText와 같다.
 * 시각이 없는 값(「2026-12-07」)은 날짜만. 못 읽으면 빈 글
 */
export declare function dateTimeText(value: string | null | undefined, options?: DateTextOptions): string;
/**
 * 시각 글 「09:05」 → 「오전 9:05」(05 15). 시각이 든 날짜 값도 받는다(시간대가 있으면 서울 시각). 못 읽거나 날짜만이면 빈 글
 */
export declare function timeText(value: string | null | undefined): string;
