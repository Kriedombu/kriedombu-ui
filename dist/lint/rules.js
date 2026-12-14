import { CONTROL_TAGS, DATE_REPLACES, DISPLAY_REPLACES, ESCAPE, FONT_SIZE_REPLACES, GRID_REPLACES, H1_REPLACES, LINE_STEP_REPLACES, LINK_REPLACES, METER_REPLACES, NAMED_COLORS, OVERLAP_REPLACES, PAGE_SKELETON, PLAIN_PARTS, RAW_COLOR_IN, STAT_REPLACES, STICKY_REPLACES, STYLE_COLOR_PROPS, SUPPRESSION, SURFACE_FILL, SURFACE_REPLACES, SVG_COLOR_ATTRS, TEMPLATE_GUIDE, WIDTH_REPLACES, arbitraryWidthOf, displayStepOf, handGridOf, handLinkOf, handStickyOf, isPhotoName, meterTrackOf, negativeOffsetOf, offThemeClass, rawFontSizeOf, rawLineStepOf, replacementOf, surfaceOf, tokensOf, } from "./assembly.js";
import { KUI_COMPONENTS, KUI_ROLES, KUI_SHADOWS } from "./data.js";
const kindOf = (spec) => spec === "kriedombu-ui" || spec.startsWith("kriedombu-ui/")
    ? "kui"
    : spec.startsWith("@heroui/")
        ? "heroui"
        : spec.startsWith(".") || spec.startsWith("@/") || spec.startsWith("~/")
            ? "app"
            : "other";
/** 지역 이름 → import한 곳 · 원래 이름 */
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
/** 그 줄 또는 윗줄에 이유 있는 억제가 있는가 */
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
/** 이름이 가리키는 같은 파일 변수의 초기 식들(const · let · var 선언의 init — 매개변수 · import는 뺌). 상수 풀기의 공용 도우미:
 *  글 조각(stringsIn) · 패널 제목(no-stat-panel) · 날짜 값(no-runtime-date-format)이 모두 이것으로 이름을 푼다.
 *  근거: ESLint 문서 Custom Rules 「Accessing Variable Scopes」(sourceCode.getScope) · Scope Manager Interface(Scope#set · Scope#upper · Variable#defs ·
 *  Definition#type "Variable" · Definition#node = VariableDeclarator) — 가장 가까운 scope에서 위로 올라가며 이름을 찾는다 */
function declsOf(context, id) {
    if (id?.type !== "Identifier")
        return [];
    let scope = context.sourceCode.getScope(id);
    while (scope) {
        const v = scope.set?.get(id.name);
        if (v)
            return v.defs;
        scope = scope.upper;
    }
    return [];
}
const initsOf = (context, id) => declsOf(context, id)
    .filter((d) => d.type === "Variable" && d.node.init)
    .map((d) => d.node.init);
/** 식 안의 글 조각(cn() · clsx() · twMerge() 인자 · 조건 양쪽 · 템플릿 · 배열 · 객체의 글 키와 값 · 같은 파일 상수 4단까지) — 측정기 stringsIn과 같은 패턴 */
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
        case "Identifier":
            for (const init of initsOf(context, node))
                stringsIn(context, init, depth + 1, out);
            break;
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
/** 글 조각 하나하나를 코드 예로 보는 규칙의 템플릿(파일의 모든 글 조각 — 변형 표 · 상수 포함 · import 경로 뺌) */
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
            description: "@heroui/*를 바로 import하지 않는다 — kriedombu-ui가 감싼 컴포넌트를 쓴다(대신 쓸 이름을 알린다)",
        },
        schema: [],
    },
    create(context) {
        const check = (node, names) => {
            const spec = String(node.source.value);
            if (!spec.startsWith("@heroui/"))
                return;
            const shown = names.length ? names : ["*"];
            report(context, "no-heroui-import", node, `${spec}를 바로 import하지 않습니다 — ${shown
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
                    return; // 형만 import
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
            description: "kriedombu-ui 컴포넌트에 className · style을 전달하지 않는다 — 모양은 컴포넌트가 정한다(forbid-component-props · no-restyle)",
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
                        report(context, "no-restyle", a, `kriedombu-ui 컴포넌트 ${s.imported}에 ${n}를 전달하지 않습니다 — 모양은 컴포넌트가 정합니다(속성 · variant로 고르고, 둘레 간격은 감싼 배치 컴포넌트 Stack · Row · Columns · CardGrid의 gap으로)`);
                }
            },
        };
    },
};
// 인라인 style · SVG 색 속성의 하드코딩 색 — no-raw-colors가 함께 본다
const inlineColors = (context) => ({
    JSXAttribute(node) {
        const n = attrName(node);
        if (!n || !node.value)
            return;
        const shout = (at, what) => report(context, "no-raw-colors", at, `${what}에 하드코딩 색 — 색은 테마 역할 var(--역할)로 씁니다(역할 목록 kriedombu-ui/tokens.json · /guide 「테마」)`);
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
const noRawColors = tokenRule("no-raw-colors", "하드코딩 색(Tailwind 팔레트 · 임의 색 값)을 쓰지 않는다 — 테마 역할로(no-raw-colors)", (tok) => {
    const k = offThemeClass(tok);
    return k
        ? `하드코딩 색 ${tok}(${k}) — 색은 테마 역할로 씁니다: 역할 이름 class(bg-surface · text-muted · border-separator · bg-accent …) 또는 var(--역할). 역할 목록은 kriedombu-ui/tokens.json · /guide 「테마」`
        : null;
}, inlineColors);
const noArbitraryWidth = tokenRule("no-arbitrary-width", "임의 너비 값(w-[…] · max-w-[…] · 그리드 열 grid-cols-[…])을 쓰지 않는다 — 배치 컴포넌트의 열거형으로(no-arbitrary-values)", (tok) => arbitraryWidthOf(tok) !== "하드코딩 값"
    ? null
    : /^grid-cols-/.test(utilityOfToken(tok))
        ? `임의 열 너비 ${tok} — ${GRID_REPLACES}, 본문 사이드 영역은 템플릿의 사이드 영역 너비 열거형(DetailPage · FormPage asideWidth)으로 정합니다(토큰을 참조하는 [var(--kui-…)]는 됩니다)`
        : `임의 너비 ${tok} — 너비는 ${WIDTH_REPLACES}로 정합니다(토큰을 참조하는 [var(--kui-…)]는 됩니다)`);
/** 변형 접두를 뗀 유틸리티(메시지 분기용 — assembly.ts utilityOf와 같은 형식: 괄호 밖 마지막 「:」 뒤) */
function utilityOfToken(token) {
    let depth = 0;
    let cut = 0;
    for (let i = 0; i < token.length; i++) {
        const c = token[i];
        if (c === "[" || c === "(")
            depth++;
        else if (c === "]" || c === ")")
            depth--;
        else if (c === ":" && depth === 0)
            cut = i + 1;
    }
    return token.slice(cut).replace(/^!|!$/g, "");
}
/** class를 받는 속성 — className · classNames · 앱 컴포넌트가 안쪽 요소로 전달하는 *ClassName(itemClassName …) — 측정기 CLASS_ATTR과 같음 */
const CLASS_ATTR = /^(?:className|classNames|[a-z][A-Za-z0-9]*ClassName)$/;
/** class 글이 네이티브 요소에 닿는 받는 쪽 — 네이티브 요소 · 바깥 패키지 · HeroUI · 앱 컴포넌트(className을 제 요소로 전달함 — 웹 `<RowCards className={cards}>`).
 *  kui 컴포넌트는 no-restyle이 class 자체를 잡는다. className 글을 보는 직접 만든 패턴 규칙(그리드 · 서피스 · sticky · 바 · 오버랩)이 모두 이 판정 하나를 쓴다 */
const reachesElement = (s) => s.src !== "kui" && s.src !== "unknown";
/** 직접 만든 서피스 · 직접 만든 그리드에서 빼는 네이티브 컨트롤(버튼 · 입력 — 측정기는 직접 만든 컨트롤로 따로 셈) */
const isControl = (s) => s.src === "html" && CONTROL_TAGS.includes(s.name);
/** JSX 요소의 class 코드 예(CLASS_ATTR — 같은 파일 상수 · cn() 인자 · 템플릿 조각 · 조건 양쪽까지 — stringsIn · declsOf) */
function classTokensOf(context, opening) {
    const out = [];
    for (const a of opening.attributes) {
        const n = attrName(a);
        if (n && CLASS_ATTR.test(n) && a.value)
            for (const str of stringsIn(context, a.value))
                out.push(...tokensOf(str));
    }
    return out;
}
/** JSX 요소의 style 객체 속성들(글 키 · 식별자 키) — 객체 글이 아니면 빈 배열 */
function stylePropsOf(opening) {
    const out = [];
    for (const a of opening.attributes) {
        if (attrName(a) !== "style" || a.value?.type !== "JSXExpressionContainer")
            continue;
        let e = a.value.expression;
        while (e.type === "TSAsExpression" || e.type === "TSSatisfiesExpression")
            e = e.expression;
        if (e.type !== "ObjectExpression")
            continue;
        for (const p of e.properties)
            if (p.type === "Property") {
                const key = p.key.type === "Identifier" ? p.key.name : String(p.key.value);
                out.push({ key, prop: p });
            }
    }
    return out;
}
/** style의 글 크기 · 줄 높이 · 자간 — 네이티브 요소(kui 컴포넌트는 no-restyle이 style 자체를 잡는다) */
const TYPE_STYLE_PROPS = {
    fontSize: "글 크기",
    lineHeight: "줄 높이",
    letterSpacing: "자간",
};
/** 이 글이면 시스템 값을 참조하거나 물려받는 것 — 하드코딩 값이 아님 */
const TYPE_STYLE_OK = /var\(--kui-|^(?:inherit|normal|unset|initial)$/;
const typeStyle = (context) => {
    let imports = new Map();
    return {
        Program(node) {
            imports = importsOf(node);
        },
        JSXOpeningElement(node) {
            if (sourceOf(node, imports).src === "kui")
                return;
            for (const { key, prop } of stylePropsOf(node)) {
                const what = TYPE_STYLE_PROPS[key];
                if (!what)
                    continue;
                const v = prop.value;
                const strs = stringsIn(context, v);
                // 디스플레이 스케일 글은 글 조각 검사(Literal)가 따로 잡는다 — 두 번 세지 않음
                if (strs.some((x) => displayStepOf(x)))
                    continue;
                const raw = (v.type === "Literal" && typeof v.value === "number") ||
                    (strs.length
                        ? strs.some((x) => x.trim() && !TYPE_STYLE_OK.test(x.trim()))
                        : true);
                if (raw)
                    report(context, "no-raw-font-size", prop, `style.${key}에 하드코딩 ${what} — ${key === "fontSize" ? FONT_SIZE_REPLACES : LINE_STEP_REPLACES}`);
            }
        },
    };
};
const noRawFontSize = tokenRule("no-raw-font-size", "하드코딩 글자 크기(text-sm · text-[13px] · text-[clamp(…)] · style.fontSize …) · 줄 높이 · 자간(leading-* · tracking-*)과 디스플레이 스케일(--kui-display-*)을 앱이 쓰지 않는다 — 시스템의 글 크기로", (tok) => {
    const u = rawFontSizeOf(tok);
    if (u)
        return `하드코딩 글자 크기 ${tok} — 글 크기는 시스템이 정합니다: ${FONT_SIZE_REPLACES}`;
    if (displayStepOf(tok))
        return `디스플레이 스케일 ${tok}를 앱이 참조하지 않습니다(닫힌 형식) — ${DISPLAY_REPLACES}`;
    const l = rawLineStepOf(tok);
    return l ? `하드코딩 ${l} ${tok} — ${LINE_STEP_REPLACES}` : null;
}, typeStyle);
/** 네이티브 요소 class 코드 예를 보는 규칙의 템플릿(직접 만든 그리드 · 직접 만든 sticky · 직접 만든 링크 스타일) — 요소마다 한 번 */
function handClassRule(name, description, judge) {
    return {
        meta: { type: "problem", docs: { description }, schema: [] },
        create(context) {
            let imports = new Map();
            return {
                Program(node) {
                    imports = importsOf(node);
                },
                JSXOpeningElement(node) {
                    const s = sourceOf(node, imports);
                    const root = rootName(node.name);
                    const spec = root ? imports.get(root)?.spec : undefined;
                    const why = judge({ ...s, spec }, classTokensOf(context, node));
                    if (why)
                        report(context, name, node, why);
                },
            };
        },
    };
}
const noHandGrid = handClassRule("no-hand-grid", "네이티브 요소 · 앱 컴포넌트에 전달한 열 수 class(grid-cols-N — 같은 파일 상수 포함)로 직접 만든 그리드를 만들지 않는다 — 배치 컴포넌트 CardGrid · Columns로(Atlassian use-primitives 패턴)", (s, classes) => {
    if (!reachesElement(s) || isControl(s))
        return null;
    const cols = classes.filter(handGridOf);
    return cols.length
        ? `직접 만든 그리드 <${s.name}>(${s.src === "html" ? "" : "전달한 class · "}${cols.join(" ")}) — ${GRID_REPLACES}`
        : null;
});
const noHandSticky = {
    meta: {
        type: "problem",
        docs: {
            description: "네이티브 요소를 직접 sticky 고정하지 않는다(class sticky · style position: sticky) — 템플릿의 sticky · StickyBar로(Primer PageLayout.Pane sticky 패턴)",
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
                if (!reachesElement(s))
                    return;
                const byClass = classTokensOf(context, node).filter(handStickyOf);
                const byStyle = stylePropsOf(node).some(({ key, prop }) => key === "position" &&
                    stringsIn(context, prop.value).some((x) => x.trim() === "sticky"));
                if (!byClass.length && !byStyle)
                    return;
                report(context, "no-hand-sticky", node, `직접 만든 sticky <${s.name}>(${byClass.length ? byClass.join(" ") : "style.position"}) — ${STICKY_REPLACES}`);
            },
        };
    },
};
const noHandLink = handClassRule("no-hand-link", "네이티브 <a> · next/link · AppLink에 링크 스타일 class(text-link · underline)를 붙여 TextLink를 흉내 내지 않는다(Atlassian no-html-anchor 패턴)", (s, classes) => {
    const anchor = (s.src === "html" && s.name === "a") ||
        (s.spec === "next/link" && s.imported === "default") ||
        (s.src === "kui" && s.imported === "AppLink");
    if (!anchor)
        return null;
    const look = classes.map(handLinkOf).filter((x) => !!x);
    return look.length
        ? `직접 만든 링크 스타일 <${s.src === "html" ? "a" : s.name}>(${[...new Set(look)].join(" ")}) — ${LINK_REPLACES}`
        : null;
});
const noHandSurface = {
    meta: {
        type: "problem",
        docs: {
            description: "네이티브 요소 · 앱 컴포넌트에 전달한 class(같은 파일 상수 포함)의 둥근 radius + 테두리(그림자) + 안쪽 여백으로 직접 만든 카드 · 칩을, 둥근 radius + 패널 바탕(bg-surface · bg-(--panel) …) + 여백으로 직접 만든 패널을 만들지 않는다 — kui 서피스 컴포넌트로(no-nested-card-surface 패턴)",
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
                if (!reachesElement(s) || isControl(s))
                    return;
                const classes = classTokensOf(context, node);
                const surf = surfaceOf(classes, KUI_ROLES, KUI_SHADOWS);
                if (!surf || surf.kind === "채움")
                    return;
                report(context, "no-hand-surface", node, `직접 만든 ${surf.kind === "필" ? "칩(필)" : surf.kind === "패널" ? "패널(둥근 radius + 패널 바탕)" : "카드"} <${s.name}>(${classes
                    .filter((c) => /rounded|border|shadow|(^|:)p[xytrblse]?-/.test(c) ||
                    (surf.kind === "패널" && SURFACE_FILL.test(utilityOfToken(c))))
                    .join(" ")}) — kriedombu-ui의 ${SURFACE_REPLACES[surf.kind]}를 씁니다`);
            },
        };
    },
};
/** JSX 요소의 자식 요소 여는 태그 — 글 · 식 안의 조건(&& · ? :) · Fragment(<>)까지, 요소 안으로는 내려가지 않음(바로 자식) */
function childOpenings(element) {
    const out = [];
    const visit = (n) => {
        if (!n)
            return;
        switch (n.type) {
            case "JSXElement":
                out.push(n.openingElement);
                break;
            case "JSXFragment":
                n.children.forEach(visit);
                break;
            case "JSXExpressionContainer":
                visit(n.expression);
                break;
            case "LogicalExpression":
                visit(n.right);
                break;
            case "ConditionalExpression":
                visit(n.consequent);
                visit(n.alternate);
                break;
        }
    };
    for (const c of element?.children ?? [])
        visit(c);
    return out;
}
/** JSX 서브트리 안 모든 요소 여는 태그(자기 포함 — map 콜백 · 조건 안까지) */
function allOpenings(node, out = []) {
    if (!node || typeof node.type !== "string")
        return out;
    if (node.type === "JSXOpeningElement")
        out.push(node);
    for (const k of Object.keys(node)) {
        if (k === "parent" || k === "loc" || k === "range")
            continue;
        const v = node[k];
        if (Array.isArray(v))
            for (const x of v)
                allOpenings(x, out);
        else if (v && typeof v === "object" && typeof v.type === "string")
            allOpenings(v, out);
    }
    return out;
}
/** 여는 태그의 이름(점 이름은 마지막 조각 — Kit.CoverPhoto → CoverPhoto) */
const tagName = (opening) => {
    let n = opening.name;
    if (n.type === "JSXMemberExpression")
        n = n.property;
    return n.type === "JSXIdentifier" ? n.name : "";
};
/** 채우는 너비가 값을 따르는가 — style.width · inlineSize가 식(템플릿 · 이름 · 계산)이거나 100%가 아닌 % 글 · transform의 scaleX · translateX 식 */
function fillsByValue(context, opening) {
    for (const { key, prop } of stylePropsOf(opening)) {
        const v = prop.value;
        if (key === "width" || key === "inlineSize") {
            if (v.type === "Literal")
                if (typeof v.value === "string" &&
                    /%/.test(v.value) &&
                    v.value.trim() !== "100%")
                    return `style.${key}`;
                else
                    continue;
            return `style.${key}`;
        }
        if (key === "transform" &&
            v.type !== "Literal" &&
            stringsIn(context, v).some((x) => /scaleX|translateX/.test(x)))
            return "style.transform";
    }
    return null;
}
const noHandMeter = {
    meta: {
        type: "problem",
        docs: {
            description: "낮은 둥근 바(overflow-hidden + rounded-full + h-px … h-3) 안 자식의 style 너비(%) · transform으로 진행 바를 직접 만들지 않는다 — Meter · ProgressBar로",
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
                if (!reachesElement(s))
                    return;
                const track = meterTrackOf(classTokensOf(context, node));
                if (!track)
                    return;
                const fill = childOpenings(node.parent)
                    .map((c) => fillsByValue(context, c))
                    .find(Boolean);
                if (!fill)
                    return;
                report(context, "no-hand-meter", node, `직접 만든 진행 바 <${s.name}>(${track.join(" ")} · 자식 ${fill}) — kriedombu-ui의 ${METER_REPLACES}`);
            },
        };
    },
};
const noHandOverlap = {
    meta: {
        type: "problem",
        docs: {
            description: "absolute + 음수 위치(-top-N · -left-N · -inset-N · -translate-y-N …)로 그림(Photo · 이름이 Photo로 끝나는 컴포넌트)을 패널 밖에 오버랩하지 않는다 — 그림은 패널 안 열에",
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
                // kui 컴포넌트에 준 class는 no-restyle이 잡는다
                if (!reachesElement(s))
                    return;
                const classes = classTokensOf(context, node);
                if (!classes.some((c) => utilityOfToken(c) === "absolute"))
                    return;
                const neg = classes
                    .map(negativeOffsetOf)
                    .filter((x) => !!x);
                if (!neg.length)
                    return;
                const photo = allOpenings(node.parent).map(tagName).find(isPhotoName);
                if (!photo)
                    return;
                report(context, "no-hand-overlap", node, `그림 <${photo}>을 음수 위치로 패널 밖에 오버랩한 직접 만든 배치 <${s.name}>(absolute ${neg.join(" ")}) — ${OVERLAP_REPLACES}`);
            },
        };
    },
};
const noSuppression = {
    meta: {
        type: "problem",
        docs: {
            description: "억제 주석(eslint-disable · @ts-ignore · @ts-expect-error · @ts-nocheck · stylelint-disable)과 이유 없는 억제를 쓰지 않는다",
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
                            message: `이유 없는 억제 kui-allow ${m[1]} — 「kui-allow ${m[1]}: 이유」로 적습니다`,
                        });
                }
            },
        };
    },
};
/** 런타임 ICU(CLDR)로 날짜 · 시각 글을 만드는 길 — 닫은 목록. 레포 eslint.config.mjs와 앱 kuiLint가 이 규칙 하나를 쓴다.
 *  근거: ECMA-402(Intl.DateTimeFormat · RelativeTimeFormat · DurationFormat · DisplayNames dateTimeField · Date.prototype.toLocale*String ·
 *  Temporal의 toLocaleString — 모두 지역 글을 ICU · CLDR에서 가져옴) · @internationalized/date DateFormatter · react-aria useDateFormatter ·
 *  react-aria-components DateSegment(글을 주지 않으면 segment.text — 브라우저 Intl). 숫자 toLocaleString(Number.prototype)은 이 규칙 밖이라
 *  toLocaleString은 날짜임이 보일 때만 — new Date(…) · new Date로 만든 · Date 형을 적은 이름 · Temporal에서 나온 값 · 날짜 · 시각 선택지(month · hour …).
 *  example은 테스트(scripts/lint-kit.test.mjs)이 목록마다 실패를 확인하는 위반 패턴 */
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
/** 식의 루트 이름(Temporal.Now.plainDateISO() → Temporal — JSX 이름의 rootName과 다름) */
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
    return declsOf(context, recv).some((d) => {
        const t = d.name?.typeAnnotation?.typeAnnotation;
        if (t?.type === "TSTypeReference" &&
            /^(Date|Temporal\.)/.test(context.sourceCode.getText(t.typeName)))
            return true;
        return (d.node?.type === "VariableDeclarator" &&
            (isNewDate(d.node.init) || exprRoot(d.node.init) === "Temporal"));
    });
}
const noRuntimeDateFormat = {
    meta: {
        type: "problem",
        docs: {
            description: "날짜 · 시각 글을 런타임 ICU(Intl.DateTimeFormat · RelativeTimeFormat · DurationFormat · DisplayNames dateTimeField · Date · Temporal의 toLocale*String · DateFormatter · useDateFormatter · 글 없는 DateSegment)에 맡기지 않는다",
        },
        schema: [],
    },
    create(context) {
        const why = (what) => `${what}는 ICU · CLDR 버전마다 글이 달라 서버와 브라우저가 갈립니다(React #418) — ${DATE_REPLACES}를 씁니다`;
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
            // 글 없는 DateSegment — react-aria가 브라우저 Intl로 만든 세그먼트 글(오전/오후 「AM · PM」)을 그린다(2026-12-03 리눅스 웹킷 #418)
            JSXOpeningElement(node) {
                if (node.selfClosing && node.name?.name === "DateSegment")
                    report(context, "no-runtime-date-format", node, why("글 없는 DateSegment(react-aria의 세그먼트 글)"));
            },
        };
    },
};
const noPageSkeleton = {
    meta: {
        type: "problem",
        docs: {
            description: "페이지 레이아웃(main · 페이지 제목 h1 · Shell · StickyHeader · SideNavRoot · Container · PageHead)를 템플릿 밖에서 그리지 않는다 — 셸 템플릿 · 페이지 템플릿을 쓴다(Primer PageLayout · Polaris s-page)",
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
                // 페이지 제목(네이티브 h1) — 템플릿이 h1 하나를 그린다(Atlassian use-heading · Primer PageHeader.Title 패턴)
                if (s.src === "html" && s.name === "h1") {
                    report(context, "no-page-skeleton", node, `페이지 레이아웃 <h1>(페이지 제목)을 템플릿 밖에서 그리지 않습니다 — ${H1_REPLACES}. 템플릿 선택: ${TEMPLATE_GUIDE}`);
                    return;
                }
                // 섹션 헤더로 만든 페이지 제목(SectionHead level 1) — 같은 일(페이지 h1)의 두 번째 길(가운데 한 페이지는 FocusPage header)
                if (s.src === "kui" &&
                    s.imported === "SectionHead" &&
                    node.attributes?.some((a) => attrName(a) === "level" &&
                        a.value?.type === "JSXExpressionContainer" &&
                        a.value.expression?.type === "Literal" &&
                        a.value.expression.value === 1)) {
                    report(context, "no-page-skeleton", node, `페이지 제목(h1)을 섹션 헤더(SectionHead level 1)로 그리지 않습니다 — ${H1_REPLACES}. 템플릿 선택: ${TEMPLATE_GUIDE}`);
                    return;
                }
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
                report(context, "no-page-skeleton", node, `페이지 레이아웃 ${s.src === "html" ? "<main>" : name}를 템플릿 밖에서 그리지 않습니다 — ${use}를 씁니다. 템플릿 선택: ${TEMPLATE_GUIDE}`);
            },
        };
    },
};
/** 직접 계산한 날짜 · 시각 글의 길 — 닫은 목록. 정규식 짐작이 아니라 식의 패턴으로 본다(오탐(false positive)을 줄임 — 테스트가 정상 패턴 0을 함께 검사함).
 *  example은 테스트(scripts/lint-kit.test.mjs)이 목록마다 실패를 확인하는 위반 패턴 · clean은 걸리지 않아야 하는 비슷한 패턴 */
export const HAND_DATE_PATHS = [
    {
        what: "월 계산 getMonth() + 1",
        example: `<p>{d.getMonth() + 1}</p>`,
        head: `const d = new Date(0)\n`,
    },
    {
        what: "날짜 · 시각 조각 이어 붙임(get…() 둘 이상)",
        example: "<p>{`${d.getFullYear()}.${d.getDate()}`}</p>",
        head: `const d = new Date(0)\n`,
    },
    {
        what: "한국어 날짜 글 형식(「${m}월 ${d}일」 · 「${y}년 ${m}월」 · 「${h}시 ${m}분」)",
        example: "<p>{`${m}월 ${n}일`}</p>",
        head: `const m = 1\nconst n = 2\n`,
    },
    {
        what: 'ISO 날짜 글 바꿔 끼움(replaceAll("-", ".") · replace(/-/g, "/"))',
        example: `<p>{iso.slice(0, 10).replaceAll("-", ".")}</p>`,
        head: `const iso = "2026-11-25"\n`,
    },
    // 구멍: 축 짧은 날짜 「10.12」를 패키지 글을 잘라 · ISO 글 조각을 이어 만드는 길(짧은 형식은 style: "short")
    {
        what: "패키지 날짜 글 자르기(dateText(…).slice · split · replace)",
        example: `<p>{dateText(iso).slice(5)}</p>`,
        head: `import { dateText } from "kriedombu-ui"\nconst iso = "2026-10-12"\n`,
    },
    {
        what: "ISO 날짜 글 조각 이어 붙임(「${iso.slice(5, 7)}.${iso.slice(8, 10)}」)",
        example: "<p>{`${iso.slice(5, 7)}.${iso.slice(8, 10)}`}</p>",
        head: `const iso = "2026-10-12"\n`,
    },
];
/** 걸리지 않아야 하는 비슷한 패턴(헛 실패 테스트) */
export const HAND_DATE_CLEAN = [
    {
        what: "버전 번호 이어 붙임",
        example: "<p>{`${major}.${minor}.${patch}`}</p>",
        head: `const major = 1\nconst minor = 2\nconst patch = 3\n`,
    },
    {
        what: "달 계산 아닌 + 1",
        example: `<p>{items.length + 1}</p>`,
        head: `const items = [1]\n`,
    },
    {
        what: "get…() 하나 · 숫자 글",
        example: "<p>{`${d.getFullYear()}년도`}</p>",
        head: `const d = new Date(0)\n`,
    },
    {
        what: "개수 · 단위 글",
        example: "<p>{`${n}개 ${m}건`}</p>",
        head: `const n = 1\nconst m = 2\n`,
    },
    {
        what: "하이픈을 공백으로",
        example: `<p>{slug.replaceAll("-", " ")}</p>`,
        head: `const slug = "a-b"\n`,
    },
    {
        what: "패키지 날짜 함수",
        example: `<p>{dateText("2026-11-25")} {dateTimeText("2026-11-25T09:10")}</p>`,
        head: `import { dateText, dateTimeText } from "kriedombu-ui"\n`,
    },
    {
        what: "패키지 짧은 형식을 글에 이어 붙임",
        example: '<p>{`${dateText(iso, { style: "short" })}부터 ${dateText(iso)}까지`}</p>',
        head: `import { dateText } from "kriedombu-ui"\nconst iso = "2026-10-12"\n`,
    },
    {
        what: "앞뒤를 잘라 줄인 글(「abcd…0123」)",
        example: "<p>{`${id.slice(0, 4)}…${id.slice(-4)}`}</p>",
        head: `const id = "abcdef0123"\n`,
    },
    {
        what: "날짜 함수가 아닌 글 자르기",
        example: `<p>{title.slice(0, 10)} {name.split(" ")[0]}</p>`,
        head: `const title = "가나다"\nconst name = "가 나"\n`,
    },
];
const DATE_GETTER = /^get(?:UTC)?(?:FullYear|Month|Date|Day|Hours|Minutes)$/;
const isCall = (n, re) => n?.type === "CallExpression" &&
    n.callee.type === "MemberExpression" &&
    re.test(keyName(n.callee.property) ?? "");
/** 식 안의 날짜 getter 호출 수(얕게 — 함수 몸 안은 보지 않음) */
function dateGetterCalls(n, depth = 0) {
    if (!n || typeof n !== "object" || depth > 12)
        return 0;
    if (n.type === "FunctionExpression" || n.type === "ArrowFunctionExpression")
        return 0;
    let c = isCall(n, DATE_GETTER) ? 1 : 0;
    for (const k of Object.keys(n)) {
        if (k === "parent" || k === "loc" || k === "range")
            continue;
        const v = n[k];
        if (Array.isArray(v))
            for (const x of v)
                c += dateGetterCalls(x, depth + 1);
        else if (v && typeof v.type === "string")
            c += dateGetterCalls(v, depth + 1);
    }
    return c;
}
/** 한국어 날짜 글 형식 — 식 뒤 「년 · 월 · 시」 + 식 뒤 「월 · 일 · 분」 */
const KO_DATE_FRAME = /\u0001\s*년\s*\u0001\s*월|\u0001\s*월\s*\u0001\s*일|\u0001\s*시\s*\u0001\s*분/;
const isLit = (n, v) => n?.type === "Literal" && n.value === v;
const isDashRegex = (n) => n?.type === "Literal" && n.regex?.pattern === "-" && /g/.test(n.regex.flags);
/** 패키지 날짜 글 함수 호출 — dateText(…) · kui.dateText(…) */
const DATE_FNS = /^(?:dateText|dateRangeText|dateTimeText|timeText)$/;
const isDateFnCall = (n) => n?.type === "CallExpression" &&
    DATE_FNS.test(n.callee.type === "Identifier"
        ? n.callee.name
        : n.callee.type === "MemberExpression"
            ? (keyName(n.callee.property) ?? "")
            : "");
/** 글 자르기 · 바꾸기 — 패키지 날짜 글의 형식을 직접 바꾸는 길(짧은 형식은 style: "short") */
const CUT = /^(?:slice|substring|substr|split|replace|replaceAll)$/;
const isNumLit = (n) => (n?.type === "Literal" && typeof n.value === "number") ||
    (n?.type === "UnaryExpression" &&
        n.operator === "-" &&
        n.argument?.type === "Literal" &&
        typeof n.argument.value === "number");
/** 숫자 자리로 자른 조각 — x.slice(5, 7) · x.substring(8) */
const isPiece = (n) => isCall(n, /^(?:slice|substring|substr)$/) &&
    n.arguments.length > 0 &&
    n.arguments.every(isNumLit);
/** 날짜 구분 기호 — 조각 사이 글이 이것뿐이면 날짜 글(「…」 같은 줄임은 아님) */
const DATE_SEP = /^(?:\.|\/|-|\. )$/;
const noHandDate = {
    meta: {
        type: "problem",
        docs: {
            description: '날짜 · 시각 글을 직접 계산하지 않는다(getMonth() + 1 · get…() 이어 붙임 · 「${m}월 ${d}일」 · replaceAll("-", ".") · 패키지 날짜 글 자르기 · ISO 글 조각 이어 붙임) — dateText · dateTimeText · timeText로(짧은 형식 · 형식 · 요일 · 연도는 시스템)',
        },
        schema: [],
    },
    create(context) {
        const flagged = new Set();
        const why = (what) => `직접 계산한 날짜 · 시각 글(${what}) — ${DATE_REPLACES}를 씁니다(형식 넷 · 요일 · 다른 해 연도 · 12시간 시각은 시스템이 정함 · 차트 축 짧은 형식 「10.12」는 style: "short")`;
        const inFlagged = (node) => context.sourceCode.getAncestors(node).some((a) => flagged.has(a));
        return {
            TemplateLiteral(node) {
                if (!node.expressions.length || inFlagged(node))
                    return;
                const frame = node.quasis
                    .map((q) => q.value.cooked ?? q.value.raw)
                    .join("\u0001");
                let what = null;
                const src = (n) => context.sourceCode.getText(n.callee.object);
                const pieces = node.expressions.some((e, i) => i > 0 &&
                    isPiece(e) &&
                    isPiece(node.expressions[i - 1]) &&
                    src(e) === src(node.expressions[i - 1]) &&
                    DATE_SEP.test(node.quasis[i].value.cooked ?? node.quasis[i].value.raw));
                if (KO_DATE_FRAME.test(frame))
                    what = "한국어 날짜 글 형식";
                else if (pieces)
                    what = "ISO 날짜 글 조각 이어 붙임";
                else if (node.expressions.reduce((a, e) => a + dateGetterCalls(e), 0) >= 2)
                    what = "날짜 · 시각 조각 이어 붙임";
                if (!what)
                    return;
                flagged.add(node);
                report(context, "no-hand-date", node, why(what));
            },
            BinaryExpression(node) {
                if (node.operator !== "+")
                    return;
                const month = /^get(?:UTC)?Month$/;
                const hit = (isCall(node.left, month) && node.right?.value === 1) ||
                    (isCall(node.right, month) && node.left?.value === 1);
                if (!hit || inFlagged(node))
                    return;
                report(context, "no-hand-date", node, why("월 계산 getMonth() + 1"));
            },
            CallExpression(node) {
                if (isCall(node, CUT) && isDateFnCall(node.callee.object)) {
                    if (inFlagged(node))
                        return;
                    flagged.add(node);
                    report(context, "no-hand-date", node, why(`패키지 날짜 글 자르기 ${keyName(node.callee.property)}() — 형식은 style로(차트 축 「10.12」는 style: "short")`));
                    return;
                }
                if (!isCall(node, /^(?:replaceAll|replace)$/))
                    return;
                const [from, to] = node.arguments;
                const dash = isLit(from, "-") ||
                    (isDashRegex(from) && keyName(node.callee.property) === "replace");
                if (!dash || !(isLit(to, ".") || isLit(to, "/")))
                    return;
                if (inFlagged(node))
                    return;
                report(context, "no-hand-date", node, why(`ISO 날짜 글 바꿔 끼움 ${keyName(node.callee.property)}("-", "${to.value}")`));
            },
        };
    },
};
/** 값을 넣은 패널 제목 — 「이름 — 값」 · 「이름: 값」(식이 구분 기호 뒤) · 숫자 · 「${n}건」(식 뒤 단위) */
const LABEL_SEP = /(?:\s[—–-]|:)\s*$/;
const UNIT_AFTER = /^\s*(?:건|개|원|명|%|점|회|일|시간|분|위)/;
const NUMERIC_TITLE = /^[\d,.\s]+(?:건|개|원|명|%|점|회|위)?$/;
function valueTitle(context, v) {
    if (!v)
        return null;
    if (v.type === "Literal" && typeof v.value === "string")
        return NUMERIC_TITLE.test(v.value.trim())
            ? `숫자 제목 「${v.value}」`
            : /\S\s+[—–]\s+\S|\S:\s+\S/.test(v.value)
                ? `「이름 — 값」 제목 「${v.value}」`
                : null;
    if (v.type !== "JSXExpressionContainer")
        return null;
    const e = v.expression;
    if (e.type === "Literal")
        return typeof e.value === "number"
            ? `숫자 제목 ${e.value}`
            : valueTitle(context, e);
    // 같은 파일 상수에 담은 제목(상수 풀기 공용 도우미)
    if (e.type === "Identifier") {
        // 한 단만 — 이름이 다른 이름을 가리키면 멈춤(돌아오는 선언에서 끝나지 않게)
        for (const init of initsOf(context, e)) {
            if (init.type === "Identifier")
                continue;
            const why = valueTitle(context, {
                type: "JSXExpressionContainer",
                expression: init,
            });
            if (why)
                return why;
        }
        return null;
    }
    if (e.type === "TemplateLiteral" && e.expressions.length) {
        const q = e.quasis.map((x) => x.value.cooked ?? x.value.raw);
        for (let i = 0; i < e.expressions.length; i++) {
            if (LABEL_SEP.test(q[i]) && (i > 0 || q[i].trim()))
                return `「이름 — 값」 제목 \`${context.sourceCode.getText(e).slice(1, -1)}\``;
            if (UNIT_AFTER.test(q[i + 1] ?? ""))
                return `값 + 단위 제목 \`${context.sourceCode.getText(e).slice(1, -1)}\``;
        }
    }
    return null;
}
const childless = (el) => !el.children?.length ||
    el.children.every((c) => c.type === "JSXText" && !c.value.trim());
const noStatPanel = {
    meta: {
        type: "problem",
        docs: {
            description: "내용 없는 Panel의 title에 값을 넣어 통계 타일처럼 쓰지 않는다(「등급 — 플러스」 · 「12건」) — StatTiles(글 값) · DetailList로",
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
                if (s.src !== "kui" || s.imported !== "Panel")
                    return;
                if (!childless(node.parent))
                    return;
                const title = node.attributes.find((a) => attrName(a) === "title");
                const what = valueTitle(context, title?.value);
                if (!what)
                    return;
                report(context, "no-stat-panel", node, `내용 없는 Panel에 값을 넣은 ${what} — 통계 타일처럼 쓰지 않습니다: ${STAT_REPLACES}`);
            },
        };
    },
};
// 네이티브 <form>의 기본 제출 — method를 적지 않으면 GET이라 값이 주소 · 기록 · 리퍼러에 남고, action이 없으면 지금 주소로 간다.
// 자바스크립트가 늦거나 끝내 실패해도(하이드레이션 전) 브라우저가 이 기본 제출을 한다(GOV.UK 「The JavaScript layer is not fault-tolerant」 · OWASP 「Information exposure through query strings」)
const FORM_METHOD_FIX = '값을 보내는 폼은 method="post" · 자바스크립트로만 처리하는 폼은 FormFrame(하이드레이션 전 제출을 스스로 막음) 또는 method="dialog" · 주소에 남아도 되는 검색 폼만 method="get"';
const literalOf = (v) => v?.type === "Literal"
    ? String(v.value)
    : v?.type === "JSXExpressionContainer" && v.expression.type === "Literal"
        ? String(v.expression.value)
        : null;
/** 폼 요소 안(같은 JSX 나무)에 비밀번호 필드가 있는가 — kui PasswordField · 네이티브 input type="password" */
function hasPassword(el, imports) {
    for (const c of el?.children ?? []) {
        if (c.type !== "JSXElement") {
            if (c.type === "JSXExpressionContainer" || c.type === "JSXFragment")
                for (const x of jsxIn(c))
                    if (hasPassword(x, imports) || isPassword(x.openingElement, imports))
                        return true;
            continue;
        }
        if (isPassword(c.openingElement, imports) || hasPassword(c, imports))
            return true;
    }
    return false;
}
function isPassword(o, imports) {
    const s = sourceOf(o, imports);
    if (s.src === "kui" && s.imported === "PasswordField")
        return true;
    return (s.src === "html" &&
        s.name === "input" &&
        o.attributes.some((a) => attrName(a) === "type" && literalOf(a.value) === "password"));
}
/** 식 · 조각 안의 JSX 요소(조건 · 목록 그리기 안의 필드까지) */
function jsxIn(n) {
    const out = [];
    const walk = (x) => {
        if (!x || typeof x !== "object")
            return;
        if (x.type === "JSXElement")
            return void out.push(x);
        for (const k of Object.keys(x)) {
            if (k === "parent" || k === "loc" || k === "range")
                continue;
            const v = x[k];
            if (Array.isArray(v))
                v.forEach(walk);
            else if (v && typeof v === "object" && typeof v.type === "string")
                walk(v);
        }
    };
    walk(n);
    return out;
}
const noImplicitGet = {
    meta: {
        type: "problem",
        docs: {
            description: "네이티브 <form>은 method를 적고, GET 폼에 비밀번호 필드를 두지 않는다 — 기본 GET은 값을 주소에 포함한다",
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
                const raw = s.src === "html" && s.name === "form";
                const frame = s.src === "kui" && s.imported === "FormFrame";
                if (!raw && !frame)
                    return;
                // 펼친 속성(...props)은 method를 모른다 — 건너뛴다
                if (node.attributes.some((a) => a.type === "JSXSpreadAttribute"))
                    return;
                const m = node.attributes.find((a) => attrName(a) === "method");
                if (raw && !m) {
                    report(context, "no-implicit-get", node, `네이티브 <form>에 method가 없습니다 — 기본은 GET이라 자바스크립트가 하이드레이션 전 · 실패했을 때 값이 주소에 포함됩니다: ${FORM_METHOD_FIX}`);
                    return;
                }
                if (m &&
                    literalOf(m.value)?.toLowerCase() === "get" &&
                    hasPassword(node.parent, imports))
                    report(context, "no-implicit-get", node, `GET 폼에 비밀번호 필드 — 비밀번호가 주소 · 기록 · 리퍼러에 남습니다: method="post" 또는 FormFrame`);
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
    "no-hand-grid": noHandGrid,
    "no-hand-sticky": noHandSticky,
    "no-hand-link": noHandLink,
    "no-hand-date": noHandDate,
    "no-stat-panel": noStatPanel,
    "no-hand-meter": noHandMeter,
    "no-hand-overlap": noHandOverlap,
    "no-implicit-get": noImplicitGet,
};
