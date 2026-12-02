import { type CalendarDate, type Time } from "@internationalized/date";
/** 못 읽는 글은 null(어드민 form-fields.tsx:255-260) */
export declare function readDate(iso: string | null | undefined): CalendarDate | null;
/** 「2026-11-25」 → 「2026.11.25」. 못 읽으면 빈 글 */
export declare const dateText: (iso: string | null | undefined) => string;
/** 「2026.11.25 - 2026.11.30」 — 한쪽만 있으면 그 쪽과 하이픈 */
export declare function dateRangeText(from: string | null | undefined, to: string | null | undefined): string;
/** 「HH:MM」 — 못 읽는 글은 null */
export declare function readTime(text: string | null | undefined): Time | null;
/** Time → 「HH:MM」 */
export declare const writeTime: (t: Time) => string;
/**
 * 「09:05」 → 「오전 9:05」(05 15). 못 읽으면 빈 글.
 * 런타임 ICU(Intl.DateTimeFormat)에 맡기지 않는다 — ICU · CLDR 판마다 글이 달라질 수 있고(CLDR 49의 한국어 날짜 「/」처럼)
 * 서버와 브라우저의 판이 다르면 서버 HTML과 첫 그림이 갈린다. 낱말은 문구(copy/ko.ts time.am · pm)
 */
export declare function timeText(text: string | null | undefined): string;
