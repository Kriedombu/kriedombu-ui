import { CONTROL_TAGS, DATE_REPLACES, ESCAPE, FONT_SIZE_REPLACES, NAMED_COLORS, PAGE_SKELETON, PLAIN_PARTS, RAW_COLOR_IN, STYLE_COLOR_PROPS, SUPPRESSION, SURFACE_REPLACES, SVG_COLOR_ATTRS, TEMPLATE_GUIDE, WIDTH_REPLACES, arbitraryWidthOf, offThemeClass, rawFontSizeOf, replacementOf, surfaceOf, tokensOf, } from "./assembly.js";
import { KUI_COMPONENTS, KUI_ROLES, KUI_SHADOWS } from "./data.js";
const kindOf = (spec) => spec === "kriedombu-ui" || spec.startsWith("kriedombu-ui/")
    ? "kui"
    : spec.startsWith("@heroui/")
        ? "heroui"
        : spec.startsWith(".") || spec.startsWith("@/") || spec.startsWith("~/")
            ? "app"
            : "other";
/** 지역 이름 → 부른 곳 · 원래 이름 */
function importsOf(program) {
    const out = new Map();
    for (const st of program.body)
        if (st.type === "ImportDeclaration")
            for (const sp of st.specifiers)
                out.set(sp.local.name, {
                    spec: String(st.source.value),
                    imported: sp.type === "ImportSpecifier"
                        ? (sp.imported.name ?? sp.imported.value)
                        : sp.type === "ImportDefaultSpecifier"
                            ? "default"
                            : "*",
                });
    return out;
}
const rootName = (name) => {
    let n = name;
    while (n.type === "JSXMemberExpression")
        n = n.object;
    return n.type === "JSXIdentifier" ? n.name : null;
};
/** JSX 태그의 출처 */
function sourceOf(opening, imports) {
    const root = rootName(opening.name);
    if (!root)
        return { src: "unknown", name: "", imported: "" };
    if (opening.name.type === "JSXIdentifier" && /^[a-z]/.test(root))
        return { src: "html", name: root, imported: root };
    const imp = imports.get(root);
    if (imp)
        return { src: kindOf(imp.spec), name: root, imported: imp.imported };
    return { src: "app", name: root, imported: root };
}
/** 그 줄 또는 윗줄에 이유 있는 탈출이 있는가 */
function escaped(context, line, rule) {
    const lines = context.sourceCode.lines;
    for (const l of [lines[line - 1], lines[line - 2]]) {
        const m = l?.match(ESCAPE);
        if (m && m[1] === rule && m[2])
            return true;
    }
    return false;
}
const report = (context, rule, node, message) => {
    if (!escaped(context, node.loc.start.line, rule))
        context.report({ node, message });
};
/** 식 안의 글 조각(cn() 인자 · 조건 양쪽 · 템플릿 · 배열 · 객체의 글 키와 값 · 같은 파일 상수 4단까지) — 측정기 stringsIn과 같은 꼴 */
function stringsIn(context, node, depth = 0, out = []) {
    if (!node || depth > 4)
        return out;
    switch (node.type) {
        case "Literal":
            if (typeof node.value === "string")
                out.push(node.value);
            break;
        case "TemplateLiteral":
            for (const q of node.quasis)
                out.push(q.value.cooked ?? q.value.raw);
            for (const e of node.expressions)
                stringsIn(context, e, depth, out);
            break;
        case "Identifier": {
            let scope = context.sourceCode.getScope(node);
            while (scope) {
                const v = scope.set?.get(node.name);
                if (v) {
                    for (const d of v.defs)
                        if (d.type === "Variable" && d.node.init)
                            stringsIn(context, d.node.init, depth + 1, out);
                    break;
                }
                scope = scope.upper;
            }
            break;
        }
        case "MemberExpression":
            stringsIn(context, node.object, depth, out);
            break;
        case "ObjectExpression":
            for (const p of node.properties)
                if (p.type === "Property") {
                    if (p.key.type === "Literal" && typeof p.key.value === "string")
                        out.push(p.key.value);
                    stringsIn(context, p.value, depth, out);
                }
            break;
        case "ConditionalExpression":
            stringsIn(context, node.consequent, depth, out);
            stringsIn(context, node.alternate, depth, out);
            break;
        case "LogicalExpression":
        case "BinaryExpression":
            stringsIn(context, node.left, depth, out);
            stringsIn(context, node.right, depth, out);
            break;
        case "CallExpression":
            for (const a of node.arguments)
                stringsIn(context, a, depth, out);
            break;
        case "ArrayExpression":
            for (const e of node.elements)
                stringsIn(context, e, depth, out);
            break;
        case "TSAsExpression":
        case "TSNonNullExpression":
        case "TSSatisfiesExpression":
        case "JSXExpressionContainer":
            stringsIn(context, node.expression, depth, out);
            break;
    }
    return out;
}
const attrName = (a) => a.type === "JSXAttribute" && a.name.type === "JSXIdentifier"
    ? a.name.name
    : null;
/** 글 조각 하나하나를 토막으로 보는 규칙의 틀(파일의 모든 글 조각 — 변형 표 · 상수 포함 · import 경로 뺌) */
function tokenRule(name, description, judge, more) {
    return {
        meta: { type: "problem", docs: { description }, schema: [] },
        create(context) {
            const check = (node, text) => {
                for (const tok of tokensOf(text)) {
                    const why = judge(tok);
                    if (why)
                        report(context, name, node, why);
                }
            };
            return {
                ...more?.(context),
                Literal(node) {
                    if (typeof node.value !== "string")
                        return;
                    const p = node.parent?.type;
                    if (p === "ImportDeclaration" ||
                        p === "ExportNamedDeclaration" ||
                        p === "ExportAllDeclaration" ||
                        p === "ImportExpression")
                        return;
                    check(node, node.value);
                },
                TemplateElement(node) {
                    check(node, node.value.cooked ?? node.value.raw);
                },
            };
        },
    };
}
const noHerouiImport = {
    meta: {
        type: "problem",
        docs: {
            description: "@heroui/*를 바로 부르지 않는다 — kriedombu-ui가 감싼 부품을 쓴다(대신 쓸 이름을 알린다)",
        },
        schema: [],
    },
    create(context) {
        const check = (node, names) => {
            const spec = String(node.source.value);
            if (!spec.startsWith("@heroui/"))
                return;
            const shown = names.length ? names : ["*"];
            report(context, "no-heroui-import", node, `${spec}를 바로 부르지 않습니다 — ${shown
                .map((n) => `${n} 대신 ${replacementOf(n, KUI_COMPONENTS)}`)
                .join(" / ")}(kriedombu-ui가 HeroUI를 감싸 테마 · 밀도 · 접근성을 맞춥니다)`);
        };
        const named = (node) => (node.specifiers ?? [])
            .filter((s) => s.importKind !== "type" && s.exportKind !== "type")
            .map((s) => s.type === "ImportDefaultSpecifier"
            ? "default"
            : s.type === "ImportNamespaceSpecifier"
                ? "*"
                : ((s.imported ?? s.local).name ?? (s.imported ?? s.local).value));
        return {
            ImportDeclaration(node) {
                if (node.importKind === "type")
                    return;
                const names = named(node);
                if (node.specifiers.length && !names.length)
                    return; // 형만 부름
                check(node, names);
            },
            ExportNamedDeclaration(node) {
                if (!node.source || node.exportKind === "type")
                    return;
                const names = named(node);
                if (node.specifiers.length && !names.length)
                    return;
                check(node, names);
            },
            ExportAllDeclaration(node) {
                if (node.exportKind !== "type")
                    check(node, []);
            },
            ImportExpression(node) {
                if (node.source.type === "Literal")
                    check(node, []);
            },
        };
    },
};
const RESTYLE = /^(className|classNames|style|UNSAFE_className|UNSAFE_style)$/;
const noRestyle = {
    meta: {
        type: "problem",
        docs: {
            description: "kriedombu-ui 부품에 className · style을 넘기지 않는다 — 모양은 부품이 정한다(forbid-component-props · no-restyle)",
        },
        schema: [],
    },
    create(context) {
        let imports = new Map();
        return {
            Program(node) {
                imports = importsOf(node);
            },
            JSXOpeningElement(node) {
                const s = sourceOf(node, imports);
                if (s.src !== "kui" || PLAIN_PARTS.includes(s.imported))
                    return;
                for (const a of node.attributes) {
                    const n = attrName(a);
                    if (n && RESTYLE.test(n))
                        report(context, "no-restyle", a, `kriedombu-ui 부품 ${s.imported}에 ${n}를 넘기지 않습니다 — 모양은 부품이 정합니다(속성 · variant로 고르고, 둘레 간격은 감싼 배치 부품 Stack · Row · Columns · CardGrid의 gap으로)`);
                }
            },
        };
    },
};
// 인라인 style · SVG 색 속성의 날 색 — no-raw-colors가 함께 본다
const inlineColors = (context) => ({
    JSXAttribute(node) {
        const n = attrName(node);
        if (!n || !node.value)
            return;
        const shout = (at, what) => report(context, "no-raw-colors", at, `${what}에 날 색 — 색은 테마 역할 var(--역할)로 씁니다(역할 목록 kriedombu-ui/tokens.json · /guide 「테마」)`);
        const raw = (v) => RAW_COLOR_IN.test(v) ||
            v.split(/\s+/).some((w) => NAMED_COLORS.test(w) && !KUI_ROLES.has(w));
        if (n === "style" && node.value.type === "JSXExpressionContainer") {
            let e = node.value.expression;
            while (e.type === "TSAsExpression" || e.type === "TSSatisfiesExpression")
                e = e.expression;
            if (e.type !== "ObjectExpression")
                return;
            for (const p of e.properties) {
                if (p.type !== "Property")
                    continue;
                const key = p.key.type === "Identifier" ? p.key.name : String(p.key.value);
                if (!STYLE_COLOR_PROPS.test(key))
                    continue;
                if (stringsIn(context, p.value).some(raw))
                    shout(p, `style.${key}`);
            }
        }
        else if (SVG_COLOR_ATTRS.includes(n) &&
            node.parent.name.type === "JSXIdentifier" &&
            /^[a-z]/.test(node.parent.name.name)) {
            const vals = stringsIn(context, node.value);
            if (vals.some((v) => RAW_COLOR_IN.test(v) || NAMED_COLORS.test(v.trim())))
                shout(node, `SVG ${n}`);
        }
    },
});
const noRawColors = tokenRule("no-raw-colors", "날 색(Tailwind 팔레트 · 임의 색 값)을 쓰지 않는다 — 테마 역할로(no-raw-colors)", (tok) => {
    const k = offThemeClass(tok);
    return k
        ? `날 색 ${tok}(${k}) — 색은 테마 역할로 씁니다: 역할 이름 class(bg-surface · text-muted · border-separator · bg-accent …) 또는 var(--역할). 역할 목록은 kriedombu-ui/tokens.json · /guide 「테마」`
        : null;
}, inlineColors);
const noArbitraryWidth = tokenRule("no-arbitrary-width", "임의 폭 값(w-[…] · max-w-[…])을 쓰지 않는다 — 배치 부품의 열거형으로(no-arbitrary-values)", (tok) => arbitraryWidthOf(tok) === "날 값"
    ? `임의 폭 ${tok} — 폭은 ${WIDTH_REPLACES}로 정합니다(토큰을 부르는 [var(--kui-…)]는 됩니다)`
    : null);
const noRawFontSize = tokenRule("no-raw-font-size", "날 글자 크기 class(text-sm · text-[13px] …)를 쓰지 않는다 — 시스템의 글 크기로", (tok) => {
    const u = rawFontSizeOf(tok);
    return u
        ? `날 글자 크기 ${tok} — 글 크기는 시스템이 정합니다: ${FONT_SIZE_REPLACES}`
        : null;
});
const noHandSurface = {
    meta: {
        type: "problem",
        docs: {
            description: "날 요소에 둥근 모서리 + 테두리(그림자) + 안쪽 여백으로 손 카드 · 칩을 만들지 않는다 — kui 표면 부품으로(no-nested-card-surface 꼴)",
        },
        schema: [],
    },
    create(context) {
        let imports = new Map();
        return {
            Program(node) {
                imports = importsOf(node);
            },
            JSXOpeningElement(node) {
                const s = sourceOf(node, imports);
                if (s.src !== "html" && s.src !== "other")
                    return;
                if (s.src === "html" && CONTROL_TAGS.includes(s.name))
                    return;
                const classes = [];
                for (const a of node.attributes) {
                    const n = attrName(a);
                    if ((n === "className" || n === "classNames") && a.value)
                        for (const str of stringsIn(context, a.value))
                            classes.push(...tokensOf(str));
                }
                const surf = surfaceOf(classes, KUI_ROLES, KUI_SHADOWS);
                if (!surf || surf.kind === "채움")
                    return;
                report(context, "no-hand-surface", node, `손으로 만든 ${surf.kind === "알약" ? "칩(알약)" : "카드"} <${s.name}>(${classes
                    .filter((c) => /rounded|border|shadow|(^|:)p[xytrblse]?-/.test(c))
                    .join(" ")}) — kriedombu-ui의 ${SURFACE_REPLACES[surf.kind]}를 씁니다`);
            },
        };
    },
};
const noSuppression = {
    meta: {
        type: "problem",
        docs: {
            description: "억제 주석(eslint-disable · @ts-ignore · @ts-expect-error · @ts-nocheck · stylelint-disable)과 이유 없는 탈출을 쓰지 않는다",
        },
        schema: [],
    },
    create(context) {
        return {
            Program() {
                for (const c of context.sourceCode.getAllComments()) {
                    for (const kind of c.value.match(SUPPRESSION) ?? [])
                        context.report({
                            loc: c.loc,
                            message: `억제 주석 ${kind} — 검사를 끄지 않고 고칩니다. 정말 예외면 그 줄 위에 「kui-allow 규칙이름: 이유」를 적습니다(장부: kriedombu-ui check)`,
                        });
                    const m = c.value.match(ESCAPE);
                    if (m && !m[2])
                        context.report({
                            loc: c.loc,
                            message: `이유 없는 탈출 kui-allow ${m[1]} — 「kui-allow ${m[1]}: 이유」로 적습니다`,
                        });
                }
            },
        };
    },
};
/** 런타임 ICU(CLDR)로 날짜 · 시각 글을 만드는 길 — 닫은 목록(D10 ⑥ 고침 3 · 결정 121). 레포 eslint.config.mjs와 앱 kuiLint가 이 규칙 하나를 쓴다.
 *  근거: ECMA-402(Intl.DateTimeFormat · RelativeTimeFormat · DurationFormat · DisplayNames dateTimeField · Date.prototype.toLocale*String ·
 *  Temporal의 toLocaleString — 모두 지역 글을 ICU · CLDR에서 가져옴) · @internationalized/date DateFormatter · react-aria useDateFormatter ·
 *  react-aria-components DateSegment(글을 주지 않으면 segment.text — 브라우저 Intl). 숫자 toLocaleString(Number.prototype)은 결정 121 밖이라
 *  toLocaleString은 날짜임이 보일 때만 — new Date(…) · new Date로 만든 · Date 형을 적은 이름 · Temporal에서 나온 값 · 날짜 · 시각 선택지(month · hour …).
 *  example은 시험(scripts/lint-kit.test.mjs)이 목록마다 빨강을 확인하는 위반 꼴 */
export const RUNTIME_DATE_PATHS = [
    {
        what: "Intl.DateTimeFormat",
        ref: "ECMA-402 DateTimeFormat",
        example: `<p>{new Intl.DateTimeFormat("ko").format(0)}</p>`,
    },
    {
        what: "Intl.RelativeTimeFormat",
        ref: "ECMA-402 RelativeTimeFormat",
        example: `<p>{new Intl.RelativeTimeFormat("ko").format(-1, "day")}</p>`,
    },
    {
        what: "Intl.DurationFormat",
        ref: "ECMA-402 DurationFormat(ES2025)",
        example: `<p>{new Intl.DurationFormat("ko").format({ hours: 1 })}</p>`,
    },
    {
        what: "Intl.DisplayNames(dateTimeField)",
        ref: "ECMA-402 DisplayNames type dateTimeField",
        example: `<p>{new Intl.DisplayNames("ko", { type: "dateTimeField" }).of("year")}</p>`,
    },
    {
        what: "toLocaleDateString",
        ref: "ECMA-402 Date.prototype.toLocaleDateString",
        example: `<p>{new Date().toLocaleDateString()}</p>`,
    },
    {
        what: "toLocaleTimeString",
        ref: "ECMA-402 Date.prototype.toLocaleTimeString",
        example: `<p>{new Date(0).toLocaleTimeString("ko-KR")}</p>`,
    },
    {
        what: "Date의 toLocaleString",
        ref: "ECMA-402 Date.prototype.toLocaleString",
        example: `<p>{new Date(0).toLocaleString("ko-KR")}</p>`,
    },
    {
        what: "Temporal의 toLocaleString",
        ref: "ECMA-402 Temporal.*.prototype.toLocaleString",
        example: `<p>{Temporal.Now.plainDateISO().toLocaleString("ko-KR")}</p>`,
    },
    {
        what: "DateFormatter",
        ref: "@internationalized/date DateFormatter",
        example: `<p>{new DateFormatter("ko").format(new Date(0))}</p>`,
        head: `import { DateFormatter } from "@internationalized/date"\n`,
    },
    {
        what: "useDateFormatter",
        ref: "react-aria i18n useDateFormatter",
        example: `<p>{String(useDateFormatter)}</p>`,
        head: `import { useDateFormatter } from "react-aria"\n`,
    },
    {
        what: "글 없는 DateSegment",
        ref: "react-aria-components DateSegment(segment.text)",
        example: `<DateSegment segment={s} />`,
    },
];
/** Intl 아래 날짜 · 시각 생성자(DisplayNames는 dateTimeField일 때만 — 따로 봄) */
const INTL_DATE = new Set([
    "DateTimeFormat",
    "RelativeTimeFormat",
    "DurationFormat",
]);
/** 날짜 · 시각에만 있는 toLocaleString 선택지(ECMA-402 DateTimeFormat options — 숫자 선택지와 겹치지 않는 것) */
const DATE_OPTION_KEYS = new Set([
    "dateStyle",
    "timeStyle",
    "calendar",
    "dayPeriod",
    "weekday",
    "era",
    "year",
    "month",
    "day",
    "hour",
    "minute",
    "second",
    "fractionalSecondDigits",
    "timeZone",
    "timeZoneName",
    "hour12",
    "hourCycle",
]);
const keyName = (k) => k?.type === "Identifier"
    ? k.name
    : typeof k?.value === "string"
        ? k.value
        : undefined;
/** Intl · globalThis.Intl · window.Intl */
const isIntl = (o) => (o?.type === "Identifier" && o.name === "Intl") ||
    (o?.type === "MemberExpression" && keyName(o.property) === "Intl");
const isNewDate = (n) => n?.type === "NewExpression" &&
    n.callee.type === "Identifier" &&
    n.callee.name === "Date";
/** 식의 뿌리 이름(Temporal.Now.plainDateISO() → Temporal — JSX 이름의 rootName과 다름) */
function exprRoot(n) {
    for (let i = 0; n && i < 20; i++) {
        if (n.type === "Identifier")
            return n.name;
        n =
            n.type === "MemberExpression"
                ? n.object
                : n.type === "CallExpression" || n.type === "NewExpression"
                    ? n.callee
                    : n.type === "ChainExpression" || n.type === "TSNonNullExpression"
                        ? n.expression
                        : undefined;
    }
    return undefined;
}
const hasDateOptions = (args) => args.some((a) => a?.type === "ObjectExpression" &&
    a.properties.some((p) => p.type === "Property" && DATE_OPTION_KEYS.has(keyName(p.key) ?? "")));
/** toLocaleString의 받는 값이 날짜임이 보이나 — new Date(…) · Temporal에서 나옴 · new Date로 만든 이름 · Date 형을 적은 이름(매개변수 포함) */
function dateEvident(context, recv) {
    if (isNewDate(recv) || exprRoot(recv) === "Temporal")
        return true;
    if (recv?.type !== "Identifier")
        return false;
    let scope = context.sourceCode.getScope(recv);
    while (scope) {
        const v = scope.set?.get(recv.name);
        if (v)
            return v.defs.some((d) => {
                const t = d.name?.typeAnnotation?.typeAnnotation;
                if (t?.type === "TSTypeReference" &&
                    /^(Date|Temporal\.)/.test(context.sourceCode.getText(t.typeName)))
                    return true;
                return (d.node?.type === "VariableDeclarator" &&
                    (isNewDate(d.node.init) || exprRoot(d.node.init) === "Temporal"));
            });
        scope = scope.upper;
    }
    return false;
}
const noRuntimeDateFormat = {
    meta: {
        type: "problem",
        docs: {
            description: "날짜 · 시각 글을 런타임 ICU(Intl.DateTimeFormat · RelativeTimeFormat · DurationFormat · DisplayNames dateTimeField · Date · Temporal의 toLocale*String · DateFormatter · useDateFormatter · 글 없는 DateSegment)에 맡기지 않는다 — 결정 121",
        },
        schema: [],
    },
    create(context) {
        const why = (what) => `${what}는 ICU · CLDR 판마다 글이 달라 서버와 브라우저가 갈립니다(React #418) — ${DATE_REPLACES}를 씁니다`;
        return {
            // Intl.DateTimeFormat · Intl["RelativeTimeFormat"] · globalThis.Intl.DurationFormat
            MemberExpression(node) {
                const n = keyName(node.property);
                if (isIntl(node.object) && n && INTL_DATE.has(n))
                    report(context, "no-runtime-date-format", node, why(`Intl.${n}`));
            },
            // const { DateTimeFormat } = Intl
            VariableDeclarator(node) {
                if (node.id.type !== "ObjectPattern" || !isIntl(node.init))
                    return;
                for (const p of node.id.properties) {
                    const n = p.type === "Property" ? keyName(p.key) : undefined;
                    if (n && INTL_DATE.has(n))
                        report(context, "no-runtime-date-format", p, why(`Intl.${n}`));
                }
            },
            // new Intl.DisplayNames(…, { type: "dateTimeField" })
            NewExpression(node) {
                const c = node.callee;
                if (c.type === "MemberExpression" &&
                    isIntl(c.object) &&
                    keyName(c.property) === "DisplayNames" &&
                    node.arguments.some((a) => a.type === "ObjectExpression" &&
                        a.properties.some((p) => p.type === "Property" &&
                            keyName(p.key) === "type" &&
                            p.value.value === "dateTimeField")))
                    report(context, "no-runtime-date-format", node, why("Intl.DisplayNames(dateTimeField)"));
            },
            CallExpression(node) {
                const p = node.callee.type === "MemberExpression" && node.callee.property;
                const n = p ? keyName(p) : undefined;
                if (n && /^toLocale(Date|Time)String$/.test(n))
                    report(context, "no-runtime-date-format", node, why(n));
                else if (n === "toLocaleString" &&
                    (dateEvident(context, node.callee.object) ||
                        hasDateOptions(node.arguments)))
                    report(context, "no-runtime-date-format", node, why(exprRoot(node.callee.object) === "Temporal"
                        ? "Temporal의 toLocaleString"
                        : "Date의 toLocaleString"));
            },
            ImportSpecifier(node) {
                const n = node.imported.name ?? node.imported.value;
                if (/^(DateFormatter|useDateFormatter)$/.test(n))
                    report(context, "no-runtime-date-format", node, why(n));
            },
            // 글 없는 DateSegment — react-aria가 브라우저 Intl로 만든 구획 글(오전/오후 「AM · PM」)을 그린다(2026-12-03 리눅스 웹킷 #418)
            JSXOpeningElement(node) {
                if (node.selfClosing && node.name?.name === "DateSegment")
                    report(context, "no-runtime-date-format", node, why("글 없는 DateSegment(react-aria의 구획 글)"));
            },
        };
    },
};
const noPageSkeleton = {
    meta: {
        type: "problem",
        docs: {
            description: "페이지 뼈대(main · Shell · StickyHeader · SideNavRoot · Container · PageHead)를 틀 밖에서 그리지 않는다 — 셸 틀 · 페이지 틀을 쓴다(D10 ④ · Primer PageLayout · Polaris s-page)",
        },
        schema: [],
    },
    create(context) {
        let imports = new Map();
        return {
            Program(node) {
                imports = importsOf(node);
            },
            JSXOpeningElement(node) {
                const s = sourceOf(node, imports);
                if (s.src !== "html" && s.src !== "kui")
                    return;
                if (s.src === "html" && s.name !== "main")
                    return;
                // SideNav.Root처럼 점 붙은 이름은 「원래 이름.속성」으로 본다
                const name = node.name.type === "JSXMemberExpression" &&
                    node.name.object.type === "JSXIdentifier"
                    ? `${s.imported}.${node.name.property.name}`
                    : node.name.type === "JSXIdentifier"
                        ? s.imported
                        : "";
                const use = Object.hasOwn(PAGE_SKELETON, name)
                    ? PAGE_SKELETON[name]
                    : null;
                if (!use)
                    return;
                report(context, "no-page-skeleton", node, `페이지 뼈대 ${s.src === "html" ? "<main>" : name}를 틀 밖에서 그리지 않습니다 — ${use}를 씁니다. 틀 선택: ${TEMPLATE_GUIDE}`);
            },
        };
    },
};
/** 규칙 이름 → 규칙 */
export const RULES = {
    "no-heroui-import": noHerouiImport,
    "no-restyle": noRestyle,
    "no-raw-colors": noRawColors,
    "no-arbitrary-width": noArbitraryWidth,
    "no-raw-font-size": noRawFontSize,
    "no-hand-surface": noHandSurface,
    "no-suppression": noSuppression,
    "no-runtime-date-format": noRuntimeDateFormat,
    "no-page-skeleton": noPageSkeleton,
};
