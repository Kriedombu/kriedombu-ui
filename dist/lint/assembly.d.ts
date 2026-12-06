import { type HandKind } from "./assembly-fields.ts";
/** kui 표면 부품 = 계약 부품 이름이 이 꼴로 끝나는 것(목록 · 묶음 · 격자는 끝말이 달라 빠진다 — CardGrid · LineCardList · AlertList · AlertActions) */
export declare const SURFACE_SUFFIX: RegExp;
/**
 * 이름은 표면 꼴이지만 표면을 그리지 않는 경우 — components/styles CSS로 확인(2026-12-03).
 * true면 늘, 객체면 그 속성 값일 때(JSX 글 속성 · DOM의 data-속성 이름이 같다 — variant → data-variant)
 *   AsidePanel: `.kui-aside`는 세로 쌓기 칸(테두리 · 바탕 없음) · ErrorState variant="page": 가운데 한 장 · EmptyState variant="line": 테두리 · 여백 0
 */
export declare const NOT_SURFACE: Readonly<Record<string, true | Readonly<Record<string, string>>>>;
/** kui가 일부러 겹쳐 그리는 표면 짝(바깥 › 안쪽 data-slot) — 렌더 검사가 세지 않는다. 비어 있으면 모든 겹침이 위반(보고서 「표면 부품 안의 표면 부품 0개」).
 *  짝은 assembly-fields.ts NESTING_ALLOWED_PAIRS 하나(조립 측정기도 같은 짝 — D10 ⑥ 고침 4). 뿌리 자리 이름은 slot 필드 · 없으면 이름 꼴 */
export declare const NESTING_ALLOWED: readonly string[];
/** 모양이 없는 부품 — 앱의 요소를 그대로 그리므로 className · style은 앱 요소의 것(70:22 100 「견본 화면 없는 동작」) */
export declare const PLAIN_PARTS: readonly string[];
/** 손 표면 판정에서 빼는 날 요소 — 입력 · 단추는 표면이 아니라 손으로 만든 컨트롤(조립 측정기 참고 줄로 따로 센다) */
export declare const CONTROL_TAGS: readonly string[];
/** HeroUI에서 표면을 그리는 것(중첩 판정) */
export declare const HEROUI_SURFACE: readonly string[];
/** HeroUI 가운데 kui에 대응 부품이 있는 표면 · 칩(직접 만든 부품의 마크업 판정) */
export declare const HEROUI_COUNTERPART: readonly string[];
/**
 * HeroUI 이름 → 대신 쓸 kriedombu-ui 이름(린트 메시지 · 측정기 근거). 대상은 모두 계약에 있어야 한다(pnpm lint-data가 본다).
 * 없는 이름은 「같은 이름이 kriedombu-ui에 있으면 그것 · 없으면 부품 목록」으로 안내한다
 */
export declare const REPLACES: Readonly<Record<string, readonly string[]>>;
/** 손으로 만든 꼴 갈래 → 대신 쓸 kui 부품(조립 필드 replaces.hand에서 — 적힌 순서) */
export declare const handReplaces: (kind: HandKind) => string;
/** 직접 만든 부품의 이름 판정 — [갈래, 이름 꼴, kui 대응 부품(조립 필드)] */
export declare const PART_CATEGORIES: readonly (readonly [HandKind, RegExp, string])[];
/** 손 표면 갈래 → 대신 쓸 kui 부품(린트 메시지 — 조립 필드 replaces.hand에서) */
export declare const SURFACE_REPLACES: {
    readonly 카드: `\uD310 ${string} \u00B7 \uCE74\uB4DC ${string} \u00B7 \uD1B5\uACC4 ${string} \u00B7 \uC548\uB0B4 ${string}`;
    readonly 알약: string;
};
/** 날 글자 크기 class 대신 쓸 것 — D14에서 Text · Heading이 생기면 이 글만 바꾼다(결정 후보 · 사용자 2026-12-03 승인 「날 글자 크기 class를 잡아 대신 쓸 것을 알리는 규칙」) */
export declare const FONT_SIZE_REPLACES = "\uD398\uC774\uC9C0 \uBA38\uB9AC PageHead \u00B7 \uC808 \uBA38\uB9AC SectionHead \u00B7 \uAE34 \uAE00 Prose \u2014 \uADF8 \uBC16\uC758 \uAE00\uC740 \uAE00 \uD06C\uAE30 \uB2E8\uACC4 var(--kui-t) \u00B7 var(--kui-s) \u00B7 var(--kui-b) \u00B7 var(--kui-x)(\uBC00\uB3C4\uB9C8\uB2E4 \uAC12\uC774 \uBC14\uB010\uB2E4)";
/** 폭 대신 쓸 것 */
export declare const WIDTH_REPLACES = "\uD2C0\uC758 \uC5F4\uAC70\uD615(ListPage \u00B7 DetailPage \u00B7 FormPage \u00B7 OverviewPage width \u00B7 FocusPage \u00B7 DocumentPage \u2014 D10 \u2463) \u00B7 \uBC30\uCE58 \uCEF4\uD3EC\uB10C\uD2B8\uC758 \uC5F4\uAC70\uD615 \u2014 Columns \u00B7 Split \u00B7 SplitPane \u00B7 CardGrid \u00B7 Stack \u00B7 Row";
/** 템플릿 밖 페이지 뼈대(D10 ④ — Primer PageLayout · Polaris s-page) — 뼈대 요소 · 부품 → 대신 쓸 틀. 틀 안에서만 그린다 */
export declare const PAGE_SKELETON: Readonly<Record<string, string>>;
/** 틀 선택(README 「템플릿 선택 안내」 한 줄) — 메시지 끝에 붙인다 */
export declare const TEMPLATE_GUIDE = "\uC5EC\uB7EC \uAC1D\uCCB4\uBA74 ListPage, \uD55C \uAC1D\uCCB4\uBA74 DetailPage, \uC785\uB825\uC774\uBA74 FormPage, \uD310 \uC5EC\uB7FF\uC774\uBA74 OverviewPage, \uBAA9\uB85D \uC606 \uC0C1\uC138\uBA74 ListDetailPage, \uBB38\uC11C + \uD328\uB110\uC774\uBA74 DocumentPage, \uC178 \uBC16 \uD55C \uAC00\uC9C0 \uC77C\uC774\uBA74 FocusPage";
/** 런타임 ICU 날짜 · 시각 글 대신 쓸 것(결정 121 — CLDR 49가 서버 · 브라우저 글을 갈랐다) */
export declare const DATE_REPLACES = "dateText \u00B7 dateRangeText \u00B7 timeText(kriedombu-ui)";
/** 억제 주석(Builder.io 「에이전트는 eslint-disable · as any · 시험 지우기로 검사를 피한다」) */
export declare const SUPPRESSION: RegExp;
/**
 * 탈출 표기 — 정상 예외 한 자리에 이유와 함께 단다(보고서 2단계 「정상 예외에 쓸 탈출 표기와 그것을 세는 장부」).
 * 꼴: 주석 안 `kui-allow 규칙이름: 이유` — 같은 줄 또는 바로 윗줄. 규칙이름은 린트 규칙(no-hand-surface …) 또는 overrides(bin check).
 * 이유가 없으면 탈출이 아니다(no-suppression이 잡는다). 장부: `kriedombu-ui check`가 모두 세어 보인다
 */
export declare const ESCAPE: RegExp;
/** 날 색 값(hex · rgb() · hsl() · oklch() · lab() …) */
export declare const RAW_COLOR_IN: RegExp;
/** 이름 색(인라인 style · SVG 속성) */
export declare const NAMED_COLORS: RegExp;
/** 인라인 style에서 색을 받는 속성 */
export declare const STYLE_COLOR_PROPS: RegExp;
/** SVG 색 속성 */
export declare const SVG_COLOR_ATTRS: readonly string[];
/** 변형 접두(`md:` · `hover:` · `[&>a]:`)와 `!`를 떼고 유틸리티만 — 괄호 안의 `:`는 자르지 않는다 */
export declare function utilityOf(token: string): string;
/** 글 한 조각 → 토막들 */
export declare const tokensOf: (s: string) => string[];
/** rounded 토막 → 값(`DEFAULT` · `lg` · `full` · `(--card-radius)` · `[6px]`) — 모서리 방향은 뗀다 · rounded가 아니면 null */
export declare function radiusOf(util: string): string | null;
export type SurfaceKind = "카드" | "알약" | "채움";
/** 클래스 묶음 → 표면 판정(roles: 색 역할 이름 · shadows: 테마 그림자 이름 — 둘 다 kui-names.json). 카드: rounded(none 아님) + (border · ring 폭 또는 shadow) + 안쪽 여백 · 알약: 그 가운데 모서리가 rounded-full뿐 · 채움: 테두리 · 그림자 없이 rounded + 바탕색 + 여백 */
export declare function surfaceOf(classes: readonly string[], roles?: ReadonlySet<string>, shadows?: ReadonlySet<string>): {
    kind: SurfaceKind;
    radii: string[];
} | null;
/** 토막 하나가 테마 밖 색이면 갈래(팔레트 · 임의 값) */
export declare function offThemeClass(token: string): "팔레트" | "임의 값" | null;
/** 임의 폭 — w · min-w · max-w · size의 [값]. var(…)로 토큰을 부르는 것은 따로(토큰) */
export declare function arbitraryWidthOf(token: string): "토큰" | "날 값" | null;
/** 날 글자 크기 — text-xs … text-9xl · text-[13px] · text-[1.1rem] · text-(length:--앱-변수). 글 크기 단계를 부르는 text-(length:--kui-t) · text-[length:var(--kui-b)]는 아님 */
export declare function rawFontSizeOf(token: string): string | null;
/** 계약 부품 이름 → 표면 부품(이름 꼴 · NOT_SURFACE가 늘 아님인 것 뺌) */
export declare const surfacesOf: (components: Iterable<string>) => string[];
/** 부품 이름 → 뿌리 자리 이름(data-slot) — 부품이 domProps(…, "이름")에 주는 꼴(PascalCase → kebab-case) */
export declare function slotOf(name: string): string;
/** 표면 부품인가 — 글 속성(JSX `variant="page"` · DOM data-variant)으로 NOT_SURFACE를 가른다 */
export declare function isSurfacePart(name: string, surfaces: ReadonlySet<string>, attrs?: Readonly<Record<string, string>>): boolean;
/** HeroUI 이름 → 대신 쓸 것 글 */
export declare function replacementOf(name: string, components: ReadonlySet<string>): string;
