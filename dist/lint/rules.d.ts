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
/** 손으로 셈한 날짜 · 시각 글의 길 — 닫은 목록(결정 161 ④ · 빈틈 G9 구멍). 정규식 짐작이 아니라 식의 꼴로 본다(헛 빨강을 줄임 — 시험이 정상 꼴 0을 함께 잼).
 *  example은 시험(scripts/lint-kit.test.mjs)이 목록마다 빨강을 확인하는 위반 꼴 · clean은 걸리지 않아야 하는 비슷한 꼴 */
export declare const HAND_DATE_PATHS: readonly [{
    readonly what: "월 셈 getMonth() + 1";
    readonly example: "<p>{d.getMonth() + 1}</p>";
    readonly head: "const d = new Date(0)\n";
}, {
    readonly what: "날짜 · 시각 조각 이어 붙임(get…() 둘 이상)";
    readonly example: "<p>{`${d.getFullYear()}.${d.getDate()}`}</p>";
    readonly head: "const d = new Date(0)\n";
}, {
    readonly what: "한국어 날짜 글 틀(「${m}월 ${d}일」 · 「${y}년 ${m}월」 · 「${h}시 ${m}분」)";
    readonly example: "<p>{`${m}월 ${n}일`}</p>";
    readonly head: "const m = 1\nconst n = 2\n";
}, {
    readonly what: "ISO 날짜 글 바꿔 끼움(replaceAll(\"-\", \".\") · replace(/-/g, \"/\"))";
    readonly example: "<p>{iso.slice(0, 10).replaceAll(\"-\", \".\")}</p>";
    readonly head: "const iso = \"2026-11-25\"\n";
}, {
    readonly what: "패키지 날짜 글 자르기(dateText(…).slice · split · replace)";
    readonly example: "<p>{dateText(iso).slice(5)}</p>";
    readonly head: "import { dateText } from \"kriedombu-ui\"\nconst iso = \"2026-10-12\"\n";
}, {
    readonly what: "ISO 날짜 글 조각 이어 붙임(「${iso.slice(5, 7)}.${iso.slice(8, 10)}」)";
    readonly example: "<p>{`${iso.slice(5, 7)}.${iso.slice(8, 10)}`}</p>";
    readonly head: "const iso = \"2026-10-12\"\n";
}];
/** 걸리지 않아야 하는 비슷한 꼴(헛 빨강 시험) */
export declare const HAND_DATE_CLEAN: readonly [{
    readonly what: "판 번호 이어 붙임";
    readonly example: "<p>{`${major}.${minor}.${patch}`}</p>";
    readonly head: "const major = 1\nconst minor = 2\nconst patch = 3\n";
}, {
    readonly what: "달 셈 아닌 + 1";
    readonly example: "<p>{items.length + 1}</p>";
    readonly head: "const items = [1]\n";
}, {
    readonly what: "get…() 하나 · 숫자 글";
    readonly example: "<p>{`${d.getFullYear()}년도`}</p>";
    readonly head: "const d = new Date(0)\n";
}, {
    readonly what: "개수 · 단위 글";
    readonly example: "<p>{`${n}개 ${m}건`}</p>";
    readonly head: "const n = 1\nconst m = 2\n";
}, {
    readonly what: "하이픈을 공백으로";
    readonly example: "<p>{slug.replaceAll(\"-\", \" \")}</p>";
    readonly head: "const slug = \"a-b\"\n";
}, {
    readonly what: "패키지 날짜 함수";
    readonly example: "<p>{dateText(\"2026-11-25\")} {dateTimeText(\"2026-11-25T09:10\")}</p>";
    readonly head: "import { dateText, dateTimeText } from \"kriedombu-ui\"\n";
}, {
    readonly what: "패키지 짧은 꼴을 글에 이어 붙임";
    readonly example: "<p>{`${dateText(iso, { style: \"short\" })}부터 ${dateText(iso)}까지`}</p>";
    readonly head: "import { dateText } from \"kriedombu-ui\"\nconst iso = \"2026-10-12\"\n";
}, {
    readonly what: "앞뒤를 잘라 줄인 글(「abcd…0123」)";
    readonly example: "<p>{`${id.slice(0, 4)}…${id.slice(-4)}`}</p>";
    readonly head: "const id = \"abcdef0123\"\n";
}, {
    readonly what: "날짜 함수가 아닌 글 자르기";
    readonly example: "<p>{title.slice(0, 10)} {name.split(\" \")[0]}</p>";
    readonly head: "const title = \"가나다\"\nconst name = \"가 나\"\n";
}];
/** 규칙 이름 → 규칙 */
export declare const RULES: Readonly<Record<string, Rule.RuleModule>>;
