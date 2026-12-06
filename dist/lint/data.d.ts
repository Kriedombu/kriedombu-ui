/** 계약의 부품 이름(모든 진입점) */
export declare const KUI_COMPONENTS: ReadonlySet<string>;
/** 색 역할 이름 */
export declare const KUI_ROLES: ReadonlySet<string>;
/** 테마 그림자 이름(--shadow-이름 — `shadow-이름`이 색 역할과 겹쳐도 그림자) */
export declare const KUI_SHADOWS: ReadonlySet<string>;
/** 부품 자리 이름(data-slot) */
export declare const KUI_SLOTS: ReadonlySet<string>;
/** 표면 부품 이름 → 뿌리 자리 이름 */
export declare const KUI_SURFACES: Readonly<Record<string, string>>;
/** 표면 부품 이름 */
export declare const KUI_SURFACE_NAMES: ReadonlySet<string>;
/** 자리 규칙(조립 필드 allowedIn · mustNotContain을 자리 이름으로 편 것) — 렌더 검사 ⑤ */
export declare const KUI_PLACEMENT: Readonly<Record<string, {
    names: string[];
    allowedIn: string[];
    mustNotContain: string[];
}>>;
