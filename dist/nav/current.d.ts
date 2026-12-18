import { type ReactElement, type ReactNode } from "react";
/** 쿼리 없는 링크는 같은 경로나 그 아래, 쿼리 붙은 링크는 같은 경로 + 그 쿼리가 모두 있을 때.
 *  맞는 것 가운데 경로가 긴 것 → 쿼리가 많은 것 → 앞의 것. 해시 링크는 고르지 않는다 */
export declare function currentHref(hrefs: readonly string[], pathname: string, search?: URLSearchParams | string): string | null;
export type NavLocationValue = {
    pathname: string;
    search?: string;
};
/** 앱이 지금 주소를 준다(Next면 usePathname · useSearchParams) — 화면을 옮겨도 다시 그려지지 않는 셸이 지금 위치를 따라간다 */
export declare function NavLocation({ value, children, }: {
    /** 지금 주소 — pathname과(있으면) search. null이면 셸이 브라우저 주소를 읽는다 */
    value: NavLocationValue | null;
    children?: ReactNode;
}): ReactElement;
/** 지금 주소 — NavLocation이 없으면 브라우저 주소(서버 첫 렌더는 없음 → 지금 위치 없음) */
export declare function useNavLocation(): NavLocationValue | null;
/** current를 주면 그것, 아니면 지금 주소로 고른다 */
export declare function useCurrent(hrefs: readonly string[], current: string | null | undefined): string | null;
