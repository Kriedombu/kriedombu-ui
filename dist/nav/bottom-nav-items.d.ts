/** 가장 적은 항목 수 — 둘이면 탭(Tabs · StatusTabs)이 맞다 */
export declare const BOTTOM_NAV_MIN = 3;
/** 가장 많은 항목 수 — 넘으면 이름이 좁아 잘린다(드로어 메뉴로) */
export declare const BOTTOM_NAV_MAX = 5;
/** 항목 수가 약속 밖이면 그 이유 글, 안이면 null */
export declare function bottomNavCountError(count: number): string | null;
