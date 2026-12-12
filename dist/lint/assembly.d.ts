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
    readonly 판: `${string}(\uBC14\uD0D5 \u00B7 \uBAA8\uC11C\uB9AC \u00B7 \uC5EC\uBC31\uC740 \uC2DC\uC2A4\uD15C\uC774 \uC815\uD568)`;
};
/** 날 글자 크기 class 대신 쓸 것 — D14에서 Text · Heading이 생기면 이 글만 바꾼다(결정 후보 · 사용자 2026-12-03 승인 「날 글자 크기 class를 잡아 대신 쓸 것을 알리는 규칙」) */
export declare const FONT_SIZE_REPLACES = "\uD398\uC774\uC9C0 \uBA38\uB9AC PageHead \u00B7 \uC808 \uBA38\uB9AC SectionHead \u00B7 \uAE34 \uAE00 Prose \u2014 \uADF8 \uBC16\uC758 \uAE00\uC740 \uAE00 \uD06C\uAE30 \uB2E8\uACC4 var(--kui-t) \u00B7 var(--kui-s) \u00B7 var(--kui-b) \u00B7 var(--kui-x)(\uBC00\uB3C4\uB9C8\uB2E4 \uAC12\uC774 \uBC14\uB010\uB2E4)";
/** 날 줄 높이 · 자간 대신 쓸 것 — 글 크기 단계의 짝 */
export declare const LINE_STEP_REPLACES = "\uC904 \uB192\uC774\uB294 \uAE00 \uD06C\uAE30 \uB2E8\uACC4\uC758 \uC9DD var(--kui-t-lh) \u00B7 var(--kui-s-lh) \u00B7 var(--kui-b-lh) \u00B7 var(--kui-x-lh), \uC790\uAC04\uC740 \uC2DC\uC2A4\uD15C \uAC12(\uD45C\uC2DC \uB2E8\uACC4\uC758 \uC790\uAC04\uC740 \uD2C0 \u00B7 \uBD80\uD488 \uC548) \u2014 \uC81C\uBAA9 \u00B7 \uAE34 \uAE00\uC740 \uBD80\uD488(PageHead \u00B7 SectionHead \u00B7 Prose)\uC774 \uC815\uD569\uB2C8\uB2E4";
/** 표시 단계(--kui-t보다 큰 글 — 결정 161 G5) 대신 쓸 것 — 닫힌 꼴: 앱은 토큰 · 클래스를 부르지 않고 틀 자료로 고른다 */
export declare const DISPLAY_REPLACES = "\uD070 \uC81C\uBAA9\uC740 \uD398\uC774\uC9C0 \uD2C0 header.size=\"display\"(\uD45C\uC2DC \uB2E8\uACC4 \u2014 kui \uCE78 1024 \uC544\uB798 28 \u00B7 \uC704 35) \u00B7 \uD788\uC5B4\uB85C \u00B7 \uBC30\uB108\uB294 \uADF8 \uD2C0 \u00B7 \uBD80\uD488\uC758 \uC790\uB9AC";
/** 폭 대신 쓸 것 */
export declare const WIDTH_REPLACES = "\uD2C0\uC758 \uC5F4\uAC70\uD615(ListPage \u00B7 DetailPage \u00B7 FormPage \u00B7 OverviewPage width \u00B7 FocusPage \u00B7 DocumentPage \u2014 D10 \u2463) \u00B7 \uBC30\uCE58 \uCEF4\uD3EC\uB10C\uD2B8\uC758 \uC5F4\uAC70\uD615 \u2014 Columns \u00B7 Split \u00B7 SplitPane \u00B7 CardGrid \u00B7 Stack \u00B7 Row";
/** 템플릿 밖 페이지 뼈대(D10 ④ — Primer PageLayout · Polaris s-page) — 뼈대 요소 · 부품 → 대신 쓸 틀. 틀 안에서만 그린다 */
export declare const PAGE_SKELETON: Readonly<Record<string, string>>;
/** 틀 선택(docs/templates.md 템플릿 선택 한 줄) — 메시지 끝에 붙인다 */
export declare const TEMPLATE_GUIDE = "\uC5EC\uB7EC \uAC1D\uCCB4\uBA74 ListPage, \uD55C \uAC1D\uCCB4\uBA74 DetailPage, \uC785\uB825\uC774\uBA74 FormPage, \uD310 \uC5EC\uB7FF\uC774\uBA74 OverviewPage, \uBAA9\uB85D \uC606 \uC0C1\uC138\uBA74 ListDetailPage, \uBB38\uC11C + \uD328\uB110\uC774\uBA74 DocumentPage, \uC178 \uBC16 \uD55C \uAC00\uC9C0 \uC77C\uC774\uBA74 FocusPage";
/** 런타임 ICU 날짜 · 시각 글 대신 쓸 것(결정 121 — CLDR 49가 서버 · 브라우저 글을 갈랐다) */
export declare const DATE_REPLACES = "dateText \u00B7 dateRangeText \u00B7 dateTimeText \u00B7 timeText(kriedombu-ui)";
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
/** 판 바탕 — 표면 역할 배경(bg-surface · bg-surface-secondary · bg-surface-tertiary · bg-panel · bg-(--panel…) · bg-(--surface…) · bg-[var(--panel…)] ·
 *  bg-[var(--surface…)]). Panel · 카드가 그리는 바탕이라, 둥근 모서리 + 여백과 함께면 테두리 없이도 손 판이다(빈틈 F13 — 웹 d-l3
 *  `rounded-(--card-radius) bg-surface` · `rounded-(--panel-radius) bg-(--panel)`이 채움으로 넘어감) */
export declare const SURFACE_FILL: RegExp;
export type SurfaceKind = "카드" | "알약" | "판" | "채움";
/** 클래스 묶음 → 표면 판정(roles: 색 역할 이름 · shadows: 테마 그림자 이름 — 둘 다 kui-names.json). 카드: rounded(none 아님) + (border · ring 폭 또는 shadow) + 안쪽 여백 · 알약: 그 가운데 모서리가 rounded-full뿐 ·
 *  판: 테두리 · 그림자 없이 rounded(rounded-full뿐은 아님) + 판 바탕(SURFACE_FILL) + 여백 · 채움: 테두리 · 그림자 없이 rounded + 그 밖의 바탕색 + 여백 */
export declare function surfaceOf(classes: readonly string[], roles?: ReadonlySet<string>, shadows?: ReadonlySet<string>): {
    kind: SurfaceKind;
    radii: string[];
} | null;
/** 토막 하나가 테마 밖 색이면 갈래(팔레트 · 임의 값) */
export declare function offThemeClass(token: string): "팔레트" | "임의 값" | null;
/** 임의 폭 — w · min-w · max-w · size의 [값] · 격자 열 grid-cols-[값](열 폭 — 빈틈 G7 구멍 3 · 결정 161 ④). var(…)로 토큰을 부르는 것은 따로(토큰) */
export declare function arbitraryWidthOf(token: string): "토큰" | "날 값" | null;
/** 날 글자 크기 — text-xs … text-9xl · text-[13px] · text-[1.1rem] · 함수 꼴 text-[clamp(…)] · text-[calc(…)] · text-[length:min(…)](결정 161 ④ — 숫자 + 단위만 보던 구멍) ·
 *  text-(length:--앱-변수). 글 크기 단계를 부르는 text-(length:--kui-t) · text-[length:var(--kui-b)]는 아님 */
export declare function rawFontSizeOf(token: string): string | null;
/** 날 줄 높이 · 자간 — leading-* · tracking-*(이름 · 숫자 · 임의 값 · 앱 변수). kui 토큰을 부르는 값(leading-(--kui-t-lh) · tracking-[var(--kui-…)])은 아님 —
 *  줄 높이는 글 크기 단계의 짝이다(tokens: --kui-*-lh · 결정 161 ④ — 잎 leading-[1.18] · tracking-tight가 린트 밖이던 구멍) */
export declare function rawLineStepOf(token: string): "줄 높이" | "자간" | null;
/** 손 격자 — 날 요소의 열 수 class grid-cols-N(변형 접두 포함). 임의 값 grid-cols-[…]는 임의 폭(arbitraryWidthOf)이 본다 */
export declare const handGridOf: (token: string) => boolean;
/** 손 sticky — position: sticky class(변형 접두 포함) */
export declare const handStickyOf: (token: string) => boolean;
/** 손 링크 꼴 — TextLink가 그리는 것(링크 역할 색 · 밑줄)을 class로 흉내 냄 */
export declare function handLinkOf(token: string): string | null;
/** 손 진행 막대의 틀 — overflow-hidden(clip) + rounded-full + 낮은 높이(h-px … h-3 · h-[12px 이하]) 셋이 함께면 그 토막들(빈틈 F13 —
 *  웹 d-l3 `h-1.5 overflow-hidden rounded-full` 안 자식 style.width %). 셋 가운데 하나라도 없으면 null */
export declare function meterTrackOf(classes: readonly string[]): string[] | null;
/** 음수 위치 — 상자를 부모 밖으로 내미는 토막(-top-N · -left-N · -right-N · -bottom-N · -inset-N · -inset-x/y-N · -start/-end-N · -translate-x/y-N ·
 *  임의 음수 값 top-[-…] · translate-y-[-…]). 가운데 맞춤 관용(-translate-x/y-1/2)은 밖으로 내밀지 않아 뺀다 */
export declare function negativeOffsetOf(token: string): string | null;
/** 이름이 그림 부품인가 — Photo · 이름이 Photo로 끝나는 앱 부품(CoverPhoto …) */
export declare const isPhotoName: (name: string) => boolean;
/** 손 진행 막대 대신 쓸 것(조립 필드 replaces.hand 「막대」) */
export declare const METER_REPLACES: string;
/** 그림을 판 밖으로 걸친 손 배치 대신 쓸 것 */
export declare const OVERLAP_REPLACES = "\uADF8\uB9BC\uC740 \uD310 \uC548\uC5D0 \uB461\uB2C8\uB2E4 \u2014 Panel \uC548 Row(\uC2DC\uC791 \uCE78\uC5D0 Photo \u00B7 \uD3ED\uC740 \uCE78\uC774), \uADF8\uB9BC\uC774 \uC8FC\uC778\uACF5\uC778 \uCE74\uB4DC\uB294 ProductCard \u00B7 LinkCard\uC758 \uADF8\uB9BC \uC790\uB9AC. \uC74C\uC218 \uC704\uCE58\uB85C \uD310 \uBC16\uC5D0 \uAC78\uCE58\uBA74 \uD310\uC758 \uC5EC\uBC31 \u00B7 \uBAA8\uC11C\uB9AC \u00B7 \uC313\uC784\uC744 \uC2DC\uC2A4\uD15C\uC774 \uBAA8\uB985\uB2C8\uB2E4";
/** 페이지 제목(날 h1) 대신 쓸 것 — 틀이 h1 하나를 그린다(4.9 「main 하나 · h1 하나」) */
export declare const H1_REPLACES = "\uD398\uC774\uC9C0 \uD2C0\uC758 header.title(ListPage \u00B7 DetailPage \u00B7 FormPage \u00B7 OverviewPage \u00B7 ListDetailPage \u2014 \uBCF4\uC774\uC9C0 \uC54A\uB294 \uC81C\uBAA9\uC740 header.isHidden \u00B7 \uC0C1\uC138 \uC606\uCE78 \uB9E8 \uC704 \uC81C\uBAA9\uC740 DetailPage headerAt=\"aside\") \u00B7 \uAC00\uC6B4\uB370 \uD55C \uC7A5 FocusPage header.title(\uD310 \uC548 \uB9E8 \uC704) \u00B7 \uCCAB \uD654\uBA74 \uB760 OverviewPage hero.title \u00B7 DocumentPage bar.title";
/** 손 격자 대신 쓸 것 */
export declare const GRID_REPLACES = "\uCE74\uB4DC \uC904\uC740 CardGrid(\uC5F4 \uC218 \u00B7 \uCE74\uB4DC \uD3ED\uC740 \uC2DC\uC2A4\uD15C \u2014 \uD310\uC815 3B \u00B7 \uADF8\uB9BC \uBE44\uC728 photoRatio \u00B7 \uCE74\uB4DC \uAF34 cardVariant \u00B7 \uADF8\uB9BC + \uAE00 \uAC00\uB85C \uC904 \uCE74\uB4DC \uBAA9\uB85D\uC740 orientation=\"horizontal\"), \uCE78 \uB098\uB214\uC740 Columns \u00B7 Split \u00B7 SplitPane \u2014 \uC8FC + \uBCF4\uC870(2 : 1) \uCE78\uC740 Split aside(\uC606\uCE78 320 \u00B7 256 \u2014 \uBE44\uC728 \uCE78\uC740 \uB450\uC9C0 \uC54A\uC74C), \uC881\uC740 \uADF8\uB9BC + \uAE00([11rem_1fr] \uAC19\uC740 \uC67C\uCABD(\uC2DC\uC791) \uC881\uC740 \uCE78)\uC740 Split aside asideAt=\"start\"";
/** 손 sticky 대신 쓸 것 */
export declare const STICKY_REPLACES = "\uC0C1\uC138 \u00B7 \uD3FC \uC606\uCE78\uC740 DetailPage \u00B7 FormPage asideSticky(\uACB0\uC815 161 G7), \uC0C1\uC138 \uBCF8\uBB38 \uCE78(\uC0AC\uC9C4 \uCE78)\uC740 DetailPage mainSticky(\uACB0\uC815 162 G17), \uC544\uB798 \uACE0\uC815 \uB9C9\uB300\uB294 StickyBar, \uBA38\uB9AC\uAE00\uC740 \uC178 \uD2C0 SiteFrame \u00B7 AdminFrame";
/** 손 링크 꼴 대신 쓸 것 */
export declare const LINK_REPLACES = "\uAE00 \uC18D \uB9C1\uD06C\uB294 TextLink(\uC0C9 \u00B7 \uBC11\uC904 \u00B7 \uCD08\uC810 \u00B7 \uBC14\uAE65 \uB9C1\uD06C \uD45C\uC2DC\uB294 \uBD80\uD488\uC774), \uBAA8\uC591 \uC5C6\uB294 \uC774\uB3D9\uC740 AppLink(class \uC5C6\uC774), \uB2E8\uCD94 \uAF34 \uC774\uB3D9\uC740 ButtonLink";
/** 값을 제목에 넣은 판 대신 쓸 것 */
export declare const STAT_REPLACES = "\uC774\uB984\uACFC \uAC12 \uD55C \uCE78\uC740 StatTiles(value\uC5D0 \uAE00 \uAC12 \u2014 \uACB0\uC815 161 G8 \u00B7 \uB2E8\uC704\uB294 unit), \uC774\uB984-\uAC12 \uC5EC\uB7FF\uC740 DetailList";
/** 표시 단계를 앱이 바로 부름 — --kui-display-* 토큰(클래스 · style 글 · 템플릿 글 어디든) · 패키지 클래스 kui-display-*. 닫힌 꼴(결정 161 G5-1)이라 쓰는 길은 틀 자료뿐 */
export declare function displayStepOf(token: string): string | null;
/** 계약 부품 이름 → 표면 부품(이름 꼴 · NOT_SURFACE가 늘 아님인 것 뺌) */
export declare const surfacesOf: (components: Iterable<string>) => string[];
/** 부품 이름 → 뿌리 자리 이름(data-slot) — 부품이 domProps(…, "이름")에 주는 꼴(PascalCase → kebab-case) */
export declare function slotOf(name: string): string;
/** 표면 부품인가 — 글 속성(JSX `variant="page"` · DOM data-variant)으로 NOT_SURFACE를 가른다 */
export declare function isSurfacePart(name: string, surfaces: ReadonlySet<string>, attrs?: Readonly<Record<string, string>>): boolean;
/** HeroUI 이름 → 대신 쓸 것 글 */
export declare function replacementOf(name: string, components: ReadonlySet<string>): string;
