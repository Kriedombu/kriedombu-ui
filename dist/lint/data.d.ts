/** 계약의 컴포넌트 이름(모든 진입점) */
export declare const KUI_COMPONENTS: ReadonlySet<string>;
/** 색 역할 이름 */
export declare const KUI_ROLES: ReadonlySet<string>;
/** 테마 그림자 이름(--shadow-이름 — `shadow-이름`이 색 역할과 겹쳐도 그림자) */
export declare const KUI_SHADOWS: ReadonlySet<string>;
/** 컴포넌트 슬롯 이름(data-slot) */
export declare const KUI_SLOTS: ReadonlySet<string>;
/** 서피스 컴포넌트 이름 → 루트 슬롯 이름 */
export declare const KUI_SURFACES: Readonly<Record<string, string>>;
/** 창 · 드로어 이름 → 루트 슬롯 이름 — 겹침의 바깥으로만 센다(assembly.ts OVERLAY_SURFACES) */
export declare const KUI_OVERLAYS: Readonly<Record<string, string>>;
/** 서피스 컴포넌트 이름 */
export declare const KUI_SURFACE_NAMES: ReadonlySet<string>;
/** 슬롯 규칙(컴포지션 필드 allowedIn · mustNotContain을 슬롯 이름으로 편 것) — 렌더 검사 ⑤ */
export declare const KUI_PLACEMENT: Readonly<Record<string, {
    names: string[];
    allowedIn: string[];
    mustNotContain: string[];
}>>;
