import type { Rule } from "eslint";
/** 런타임 ICU(CLDR)로 날짜 · 시각 글을 만드는 길 — 닫은 목록(D10 ⑥ 고침 3 · 결정 121). 레포 eslint.config.mjs와 앱 kuiLint가 이 규칙 하나를 쓴다.
 *  근거: ECMA-402(Intl.DateTimeFormat · RelativeTimeFormat · DurationFormat · DisplayNames dateTimeField · Date.prototype.toLocale*String ·
 *  Temporal의 toLocaleString — 모두 지역 글을 ICU · CLDR에서 가져옴) · @internationalized/date DateFormatter · react-aria useDateFormatter ·
 *  react-aria-components DateSegment(글을 주지 않으면 segment.text — 브라우저 Intl). 숫자 toLocaleString(Number.prototype)은 결정 121 밖이라
 *  toLocaleString은 날짜임이 보일 때만 — new Date(…) · new Date로 만든 · Date 형을 적은 이름 · Temporal에서 나온 값 · 날짜 · 시각 선택지(month · hour …).
 *  example은 시험(scripts/lint-kit.test.mjs)이 목록마다 빨강을 확인하는 위반 꼴 */
export declare const RUNTIME_DATE_PATHS: readonly [{
    readonly what: "Intl.DateTimeFormat";
    readonly ref: "ECMA-402 DateTimeFormat";
    readonly example: "<p>{new Intl.DateTimeFormat(\"ko\").format(0)}</p>";
}, {
    readonly what: "Intl.RelativeTimeFormat";
    readonly ref: "ECMA-402 RelativeTimeFormat";
    readonly example: "<p>{new Intl.RelativeTimeFormat(\"ko\").format(-1, \"day\")}</p>";
}, {
    readonly what: "Intl.DurationFormat";
    readonly ref: "ECMA-402 DurationFormat(ES2025)";
    readonly example: "<p>{new Intl.DurationFormat(\"ko\").format({ hours: 1 })}</p>";
}, {
    readonly what: "Intl.DisplayNames(dateTimeField)";
    readonly ref: "ECMA-402 DisplayNames type dateTimeField";
    readonly example: "<p>{new Intl.DisplayNames(\"ko\", { type: \"dateTimeField\" }).of(\"year\")}</p>";
}, {
    readonly what: "toLocaleDateString";
    readonly ref: "ECMA-402 Date.prototype.toLocaleDateString";
    readonly example: "<p>{new Date().toLocaleDateString()}</p>";
}, {
    readonly what: "toLocaleTimeString";
    readonly ref: "ECMA-402 Date.prototype.toLocaleTimeString";
    readonly example: "<p>{new Date(0).toLocaleTimeString(\"ko-KR\")}</p>";
}, {
    readonly what: "Date의 toLocaleString";
    readonly ref: "ECMA-402 Date.prototype.toLocaleString";
    readonly example: "<p>{new Date(0).toLocaleString(\"ko-KR\")}</p>";
}, {
    readonly what: "Temporal의 toLocaleString";
    readonly ref: "ECMA-402 Temporal.*.prototype.toLocaleString";
    readonly example: "<p>{Temporal.Now.plainDateISO().toLocaleString(\"ko-KR\")}</p>";
}, {
    readonly what: "DateFormatter";
    readonly ref: "@internationalized/date DateFormatter";
    readonly example: "<p>{new DateFormatter(\"ko\").format(new Date(0))}</p>";
    readonly head: "import { DateFormatter } from \"@internationalized/date\"\n";
}, {
    readonly what: "useDateFormatter";
    readonly ref: "react-aria i18n useDateFormatter";
    readonly example: "<p>{String(useDateFormatter)}</p>";
    readonly head: "import { useDateFormatter } from \"react-aria\"\n";
}, {
    readonly what: "글 없는 DateSegment";
    readonly ref: "react-aria-components DateSegment(segment.text)";
    readonly example: "<DateSegment segment={s} />";
}];
/** 규칙 이름 → 규칙 */
export declare const RULES: Readonly<Record<string, Rule.RuleModule>>;
