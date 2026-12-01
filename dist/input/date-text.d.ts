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
/** 「09:05」 → 「오전 9:05」. 못 읽으면 빈 글 */
export declare function timeText(text: string | null | undefined): string;
