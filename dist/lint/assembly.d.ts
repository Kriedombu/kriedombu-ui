import { type HandKind } from "./assembly-fields.ts";
/** kui 서피스 컴포넌트 = 계약 컴포넌트 이름이 이 패턴으로 끝나는 것(목록 · 그룹 · 그리드는 끝말이 달라 빠진다 — CardGrid · LineCardList · AlertList · AlertActions) */
export declare const SURFACE_SUFFIX: RegExp;
/**
 * 이름은 서피스 패턴이지만 서피스를 그리지 않는 경우 — components/styles CSS로 확인(2026-12-03).
 * true면 늘, 객체면 그 속성 값일 때(JSX 글 속성 · DOM의 data-속성 이름이 같다 — variant → data-variant)
 *   AsidePanel: `.kui-aside`는 세로 스택 영역(테두리 · 바탕 없음) · ErrorState variant="page": 가운데 한 페이지 · EmptyState variant="line": 테두리 · 여백 0
 */
export declare const NOT_SURFACE: Readonly<Record<string, true | Readonly<Record<string, string>>>>;
/** kui가 일부러 겹쳐 그리는 서피스 짝(바깥 › 안쪽 data-slot) — 렌더 검사가 세지 않는다. 비어 있으면 모든 겹침이 위반(보고서 「서피스 컴포넌트 안의 서피스 컴포넌트 0개」).
 *  짝은 assembly-fields.ts NESTING_ALLOWED_PAIRS 하나(컴포지션 측정 스크립트도 같은 짝). 루트 슬롯 이름은 slot 필드 · 없으면 이름 형식 */
export declare const NESTING_ALLOWED: readonly string[];
/** 모양이 없는 컴포넌트 — 앱의 요소를 그대로 그리므로 className · style은 앱 요소의 것(70:22 100 「샘플 화면 없는 동작」) */
export declare const PLAIN_PARTS: readonly string[];
/** 직접 만든 서피스 판정에서 빼는 네이티브 요소 — 입력 · 버튼은 서피스가 아니라 직접 만든 컨트롤(컴포지션 측정 스크립트 참고 항목으로 따로 센다) */
export declare const CONTROL_TAGS: readonly string[];
/** HeroUI에서 서피스를 그리는 것(중첩 판정) */
export declare const HEROUI_SURFACE: readonly string[];
/** HeroUI 가운데 kui에 대응 컴포넌트가 있는 서피스 · 칩(직접 만든 컴포넌트의 마크업 판정) */
export declare const HEROUI_COUNTERPART: readonly string[];
/**
 * HeroUI 이름 → 대신 쓸 kriedombu-ui 이름(린트 메시지 · 측정기 근거). 대상은 모두 계약에 있어야 한다(pnpm lint-data가 본다).
 * 없는 이름은 「같은 이름이 kriedombu-ui에 있으면 그것 · 없으면 컴포넌트 목록」으로 안내한다
 */
export declare const REPLACES: Readonly<Record<string, readonly string[]>>;
/** 직접 만든 형태 종류 → 대신 쓸 kui 컴포넌트(컴포지션 필드 replaces.hand에서 — 적힌 순서) */
export declare const handReplaces: (kind: HandKind) => string;
/** 직접 만든 컴포넌트의 이름 판정 — [종류, 이름 패턴, kui 대응 컴포넌트(컴포지션 필드)] */
export declare const PART_CATEGORIES: readonly (readonly [HandKind, RegExp, string])[];
/** 직접 만든 서피스 종류 → 대신 쓸 kui 컴포넌트(린트 메시지 — 컴포지션 필드 replaces.hand에서) */
export declare const SURFACE_REPLACES: {
    readonly 카드: `\uD328\uB110 ${string} \u00B7 \uCE74\uB4DC ${string} \u00B7 \uD1B5\uACC4 ${string} \u00B7 \uC548\uB0B4 ${string}`;
    readonly 필: string;
    readonly 패널: `${string}(\uBC14\uD0D5 \u00B7 radius \u00B7 \uC5EC\uBC31\uC740 \uC2DC\uC2A4\uD15C\uC774 \uC815\uD568)`;
};
/** 하드코딩 글자 크기 class 대신 쓸 것 — Text · Heading이 생기면 이 글만 바꾼다 */
export declare const FONT_SIZE_REPLACES = "\uD398\uC774\uC9C0 \uD5E4\uB354 PageHead \u00B7 \uC139\uC158 \uC81C\uBAA9 SectionHead \u00B7 \uAE34 \uAE00 Prose \u2014 \uADF8 \uBC16\uC758 \uAE00\uC740 \uD0C0\uC774\uD3EC\uADF8\uB798\uD53C \uC2A4\uCF00\uC77C var(--kui-t) \u00B7 var(--kui-s) \u00B7 var(--kui-b) \u00B7 var(--kui-x)(\uBC00\uB3C4\uB9C8\uB2E4 \uAC12\uC774 \uBC14\uB010\uB2E4)";
/** 하드코딩 줄 높이 · 자간 대신 쓸 것 — 타이포그래피 스케일의 짝 */
export declare const LINE_STEP_REPLACES = "\uC904 \uB192\uC774\uB294 \uD0C0\uC774\uD3EC\uADF8\uB798\uD53C \uC2A4\uCF00\uC77C\uC758 \uC9DD var(--kui-t-lh) \u00B7 var(--kui-s-lh) \u00B7 var(--kui-b-lh) \u00B7 var(--kui-x-lh), \uC790\uAC04\uC740 \uC2DC\uC2A4\uD15C \uAC12(\uB514\uC2A4\uD50C\uB808\uC774 \uC2A4\uCF00\uC77C\uC758 \uC790\uAC04\uC740 \uD15C\uD50C\uB9BF \u00B7 \uCEF4\uD3EC\uB10C\uD2B8 \uC548) \u2014 \uC81C\uBAA9 \u00B7 \uAE34 \uAE00\uC740 \uCEF4\uD3EC\uB10C\uD2B8(PageHead \u00B7 SectionHead \u00B7 Prose)\uAC00 \uC815\uD569\uB2C8\uB2E4";
/** 디스플레이 스케일(--kui-t보다 큰 글) 대신 쓸 것 — 닫힌 형식: 앱은 토큰 · 클래스를 쓰지 않고 템플릿 데이터로 고른다 */
export declare const DISPLAY_REPLACES = "\uD070 \uC81C\uBAA9\uC740 \uD398\uC774\uC9C0 \uD15C\uD50C\uB9BF header.size=\"display\"(\uB514\uC2A4\uD50C\uB808\uC774 \uC2A4\uCF00\uC77C \u2014 kui \uCEE8\uD14C\uC774\uB108 1024 \uC544\uB798 28 \u00B7 \uC704 35) \u00B7 \uD788\uC5B4\uB85C \u00B7 \uBC30\uB108\uB294 \uADF8 \uD15C\uD50C\uB9BF \u00B7 \uCEF4\uD3EC\uB10C\uD2B8\uC758 \uC2AC\uB86F";
/** 너비 대신 쓸 것 */
export declare const WIDTH_REPLACES = "\uD15C\uD50C\uB9BF\uC758 \uC5F4\uAC70\uD615(ListPage \u00B7 DetailPage \u00B7 FormPage \u00B7 OverviewPage width \u00B7 FocusPage \u00B7 DocumentPage) \u00B7 \uBC30\uCE58 \uCEF4\uD3EC\uB10C\uD2B8\uC758 \uC5F4\uAC70\uD615 \u2014 Columns \u00B7 Split \u00B7 SplitPane \u00B7 CardGrid \u00B7 Stack \u00B7 Row";
/** 템플릿 밖 페이지 레이아웃(Primer PageLayout · Polaris s-page) — 레이아웃 요소 · 컴포넌트 → 대신 쓸 템플릿. 템플릿 안에서만 그린다 */
export declare const PAGE_SKELETON: Readonly<Record<string, string>>;
/** 템플릿 선택(docs/templates.md 템플릿 선택 한 줄) — 메시지 끝에 붙인다 */
export declare const TEMPLATE_GUIDE = "\uC5EC\uB7EC \uAC1D\uCCB4\uBA74 ListPage, \uD55C \uAC1D\uCCB4\uBA74 DetailPage, \uC785\uB825\uC774\uBA74 FormPage, \uD328\uB110 \uC5EC\uB7FF\uC774\uBA74 OverviewPage, \uBAA9\uB85D \uC606 \uC0C1\uC138\uBA74 ListDetailPage, \uBB38\uC11C + \uD328\uB110\uC774\uBA74 DocumentPage, \uC178 \uBC16 \uD55C \uAC00\uC9C0 \uC77C\uC774\uBA74 FocusPage";
/** 런타임 ICU 날짜 · 시각 글 대신 쓸 것(CLDR 49가 서버 · 브라우저 글을 서로 다르게 만들었다) */
export declare const DATE_REPLACES = "dateText \u00B7 dateRangeText \u00B7 dateTimeText \u00B7 timeText(kriedombu-ui)";
/** 억제 주석(Builder.io 「에이전트는 eslint-disable · as any · 테스트 지우기로 검사를 피한다」) */
export declare const SUPPRESSION: RegExp;
/**
 * 억제 주석 — 정상 예외 한 위치에 이유와 함께 단다(보고서 2단계 「정상 예외에 쓸 억제 주석과 그것을 세는 장부」).
 * 형식: 주석 안 `kui-allow 규칙이름: 이유` — 같은 줄 또는 바로 윗줄. 규칙이름은 린트 규칙(no-hand-surface …) 또는 overrides(bin check).
 * 이유가 없으면 억제가 아니다(no-suppression이 잡는다). 장부: `kriedombu-ui check`가 모두 세어 보인다
 */
export declare const ESCAPE: RegExp;
/** 하드코딩 색 값(hex · rgb() · hsl() · oklch() · lab() …) */
export declare const RAW_COLOR_IN: RegExp;
/** 이름 색(인라인 style · SVG 속성) */
export declare const NAMED_COLORS: RegExp;
/** 인라인 style에서 색을 받는 속성 */
export declare const STYLE_COLOR_PROPS: RegExp;
/** SVG 색 속성 */
export declare const SVG_COLOR_ATTRS: readonly string[];
/** 변형 접두(`md:` · `hover:` · `[&>a]:`)와 `!`를 떼고 유틸리티만 — 괄호 안의 `:`는 자르지 않는다 */
export declare function utilityOf(token: string): string;
/** 글 한 조각 → 코드 예들 */
export declare const tokensOf: (s: string) => string[];
/** rounded 코드 예 → 값(`DEFAULT` · `lg` · `full` · `(--card-radius)` · `[6px]`) — radius 방향은 뗀다 · rounded가 아니면 null */
export declare function radiusOf(util: string): string | null;
/** 패널 바탕 — 서피스 역할 배경(bg-surface · bg-surface-secondary · bg-surface-tertiary · bg-panel · bg-(--panel…) · bg-(--surface…) · bg-[var(--panel…)] ·
 *  bg-[var(--surface…)]). Panel · 카드가 그리는 바탕이라, 둥근 radius + 여백과 함께면 테두리 없이도 직접 만든 패널이다(웹 d-l3
 *  `rounded-(--card-radius) bg-surface` · `rounded-(--panel-radius) bg-(--panel)`이 채움으로 넘어감) */
export declare const SURFACE_FILL: RegExp;
export type SurfaceKind = "카드" | "필" | "패널" | "채움";
/** 클래스 목록 → 서피스 판정(roles: 색 역할 이름 · shadows: 테마 그림자 이름 — 둘 다 kui-names.json). 카드: rounded(none 아님) + (border · ring 너비 또는 shadow) + 안쪽 여백 · 필: 그 가운데 radius가 rounded-full뿐 ·
 *  패널: 테두리 · 그림자 없이 rounded(rounded-full뿐은 아님) + 패널 바탕(SURFACE_FILL) + 여백 · 채움: 테두리 · 그림자 없이 rounded + 그 밖의 배경색 + 여백 */
export declare function surfaceOf(classes: readonly string[], roles?: ReadonlySet<string>, shadows?: ReadonlySet<string>): {
    kind: SurfaceKind;
    radii: string[];
} | null;
/** 코드 예 하나가 테마 밖 색이면 종류(팔레트 · 임의 값) */
export declare function offThemeClass(token: string): "팔레트" | "임의 값" | null;
/** 임의 너비 — w · min-w · max-w · size의 [값] · 그리드 열 grid-cols-[값](열 너비). var(…)로 토큰을 참조하는 것은 따로(토큰) */
export declare function arbitraryWidthOf(token: string): "토큰" | "하드코딩 값" | null;
/** 하드코딩 글자 크기 — text-xs … text-9xl · text-[13px] · text-[1.1rem] · 함수 형식 text-[clamp(…)] · text-[calc(…)] · text-[length:min(…)](숫자 + 단위만 보던 구멍) ·
 *  text-(length:--앱-변수). 타이포그래피 스케일을 참조하는 text-(length:--kui-t) · text-[length:var(--kui-b)]는 아님 */
export declare function rawFontSizeOf(token: string): string | null;
/** 하드코딩 줄 높이 · 자간 — leading-* · tracking-*(이름 · 숫자 · 임의 값 · 앱 변수). kui 토큰을 참조하는 값(leading-(--kui-t-lh) · tracking-[var(--kui-…)])은 아님 —
 *  줄 높이는 타이포그래피 스케일의 짝이다(tokens: --kui-*-lh — 사용하는 앱 leading-[1.18] · tracking-tight가 린트 밖이던 구멍) */
export declare function rawLineStepOf(token: string): "줄 높이" | "자간" | null;
/** 직접 만든 그리드 — 네이티브 요소의 열 수 class grid-cols-N(변형 접두 포함). 임의 값 grid-cols-[…]는 임의 너비(arbitraryWidthOf)가 본다 */
export declare const handGridOf: (token: string) => boolean;
/** 직접 만든 sticky — position: sticky class(변형 접두 포함) */
export declare const handStickyOf: (token: string) => boolean;
/** 직접 만든 링크 스타일 — TextLink가 그리는 것(링크 역할 색 · 밑줄)을 class로 흉내 냄 */
export declare function handLinkOf(token: string): string | null;
/** 직접 만든 진행 바의 템플릿 — overflow-hidden(clip) + rounded-full + 낮은 높이(h-px … h-3 · h-[12px 이하]) 셋이 함께면 그 코드 예들(
 *  웹 d-l3 `h-1.5 overflow-hidden rounded-full` 안 자식 style.width %). 셋 가운데 하나라도 없으면 null */
export declare function meterTrackOf(classes: readonly string[]): string[] | null;
/** 음수 위치 — 상자를 부모 밖으로 내미는 코드 예(-top-N · -left-N · -right-N · -bottom-N · -inset-N · -inset-x/y-N · -start/-end-N · -translate-x/y-N ·
 *  임의 음수 값 top-[-…] · translate-y-[-…]). 가운데 맞춤 관용(-translate-x/y-1/2)은 밖으로 내밀지 않아 뺀다 */
export declare function negativeOffsetOf(token: string): string | null;
/** 이름이 그림 컴포넌트인가 — Photo · 이름이 Photo로 끝나는 앱 컴포넌트(CoverPhoto …) */
export declare const isPhotoName: (name: string) => boolean;
/** 직접 만든 진행 바 대신 쓸 것(컴포지션 필드 replaces.hand 「진행 바」) */
export declare const METER_REPLACES: string;
/** 그림을 패널 밖으로 오버랩한 직접 만든 배치 대신 쓸 것 */
export declare const OVERLAP_REPLACES = "\uADF8\uB9BC\uC740 \uD328\uB110 \uC548\uC5D0 \uB461\uB2C8\uB2E4 \u2014 Panel \uC548 Row(\uC2DC\uC791 \uC5F4\uC5D0 Photo \u00B7 \uB108\uBE44\uB294 \uC5F4\uC774), \uADF8\uB9BC\uC774 \uC8FC\uC778\uACF5\uC778 \uCE74\uB4DC\uB294 ProductCard \u00B7 LinkCard\uC758 \uC774\uBBF8\uC9C0 \uC601\uC5ED. \uC74C\uC218 \uC704\uCE58\uB85C \uD328\uB110 \uBC16\uC5D0 \uC624\uBC84\uB7A9\uD558\uBA74 \uD328\uB110\uC758 \uC5EC\uBC31 \u00B7 radius \u00B7 \uC313\uC784\uC744 \uC2DC\uC2A4\uD15C\uC774 \uBAA8\uB985\uB2C8\uB2E4";
/** 페이지 제목(네이티브 h1) 대신 쓸 것 — 템플릿이 h1 하나를 그린다(4.9 「main 하나 · h1 하나」) */
export declare const H1_REPLACES = "\uD398\uC774\uC9C0 \uD15C\uD50C\uB9BF\uC758 header.title(ListPage \u00B7 DetailPage \u00B7 FormPage \u00B7 OverviewPage \u00B7 ListDetailPage \u2014 \uBCF4\uC774\uC9C0 \uC54A\uB294 \uC81C\uBAA9\uC740 header.isHidden \u00B7 \uC0C1\uC138 \uC0AC\uC774\uB4DC \uC601\uC5ED \uB9E8 \uC704 \uC81C\uBAA9\uC740 DetailPage headerAt=\"aside\") \u00B7 \uAC00\uC6B4\uB370 \uD55C \uD398\uC774\uC9C0 FocusPage header.title(\uD328\uB110 \uC548 \uB9E8 \uC704) \u00B7 \uCCAB \uD654\uBA74 \uBC34\uB4DC OverviewPage hero.title \u00B7 DocumentPage bar.title";
/** 직접 만든 그리드 대신 쓸 것 */
export declare const GRID_REPLACES = "\uCE74\uB4DC \uC904\uC740 CardGrid(\uC5F4 \uC218 \u00B7 \uCE74\uB4DC \uB108\uBE44\uB294 \uC2DC\uC2A4\uD15C \u00B7 \uADF8\uB9BC \uBE44\uC728 photoRatio \u00B7 \uCE74\uB4DC variant cardVariant \u00B7 \uADF8\uB9BC + \uAE00 \uAC00\uB85C \uCE74\uB4DC \uBAA9\uB85D\uC740 orientation=\"horizontal\"), \uC5F4 \uB098\uB214\uC740 Columns \u00B7 Split \u00B7 SplitPane \u2014 \uC8FC + \uBCF4\uC870(2 : 1) \uC5F4\uC740 Split aside(\uC0AC\uC774\uB4DC \uC601\uC5ED 320 \u00B7 256 \u2014 \uBE44\uC728 \uC5F4\uC740 \uB450\uC9C0 \uC54A\uC74C), \uC881\uC740 \uADF8\uB9BC + \uAE00([11rem_1fr] \uAC19\uC740 \uC67C\uCABD(\uC2DC\uC791) \uC881\uC740 \uC5F4)\uC740 Split aside asideAt=\"start\"";
/** 직접 만든 sticky 대신 쓸 것 */
export declare const STICKY_REPLACES = "\uC0C1\uC138 \u00B7 \uD3FC \uC0AC\uC774\uB4DC \uC601\uC5ED\uC740 DetailPage \u00B7 FormPage asideSticky, \uC0C1\uC138 \uBCF8\uBB38 \uC5F4(\uC0AC\uC9C4 \uC5F4)\uC740 DetailPage mainSticky, \uD558\uB2E8 \uACE0\uC815 \uBC14\uB294 StickyBar, \uD5E4\uB354\uB294 \uC178 \uD15C\uD50C\uB9BF SiteFrame \u00B7 AdminFrame";
/** 직접 만든 링크 스타일 대신 쓸 것 */
export declare const LINK_REPLACES = "\uAE00 \uC18D \uB9C1\uD06C\uB294 TextLink(\uC0C9 \u00B7 \uBC11\uC904 \u00B7 \uD3EC\uCEE4\uC2A4 \u00B7 \uBC14\uAE65 \uB9C1\uD06C \uD45C\uC2DC\uB294 \uCEF4\uD3EC\uB10C\uD2B8\uAC00), \uBAA8\uC591 \uC5C6\uB294 \uC774\uB3D9\uC740 AppLink(class \uC5C6\uC774), \uBC84\uD2BC \uC2A4\uD0C0\uC77C \uC774\uB3D9\uC740 ButtonLink";
/** 값을 제목에 넣은 패널 대신 쓸 것 */
export declare const STAT_REPLACES = "\uC774\uB984\uACFC \uAC12 \uD55C \uCE78\uC740 StatTiles(value\uC5D0 \uAE00 \uAC12 \u00B7 \uB2E8\uC704\uB294 unit), \uC774\uB984-\uAC12 \uC5EC\uB7FF\uC740 DetailList";
/** 디스플레이 스케일을 앱이 바로 참조함 — --kui-display-* 토큰(클래스 · style 글 · 템플릿 글 어디든) · 패키지 클래스 kui-display-*. 닫힌 형식이라 쓰는 길은 템플릿 데이터뿐 */
export declare function displayStepOf(token: string): string | null;
/**
 * 창 · 드로어 — 겹침의 바깥으로만 세는 서피스(렌더 검사 「서피스 안 서피스」 · CSS 서피스 컨텍스트). 창 radius는 카드 radius와 다른 단계라
 * 「서피스 radius 값」에는 넣지 않는다. 안에 둔 패널 · 빈 화면 · 오류 덩어리는 스스로 평평해지고 겹침은 경고 — 안쪽은 섹션 제목 · Stack으로
 * (Polaris s-modal 「Replace Modal.Section with semantic content」 · 겹친 s-section은 제 테두리 없음). 얼럿 · 오류 요약은 창이 품는 것이라 허용 짝(NESTING_ALLOWED_PAIRS · Primer Dialog 안 Banner)
 */
export declare const OVERLAY_SURFACES: readonly string[];
/** 계약 컴포넌트 이름 → 서피스 컴포넌트(이름 패턴 · NOT_SURFACE가 늘 아님인 것 뺌) */
export declare const surfacesOf: (components: Iterable<string>) => string[];
/** 컴포넌트 이름 → 루트 슬롯 이름(data-slot) — 컴포넌트가 domProps(…, "이름")에 주는 형식(PascalCase → kebab-case) */
export declare function slotOf(name: string): string;
/** 서피스 컴포넌트인가 — 글 속성(JSX `variant="page"` · DOM data-variant)으로 NOT_SURFACE를 가른다 */
export declare function isSurfacePart(name: string, surfaces: ReadonlySet<string>, attrs?: Readonly<Record<string, string>>): boolean;
/** HeroUI 이름 → 대신 쓸 것 글 */
export declare function replacementOf(name: string, components: ReadonlySet<string>): string;
