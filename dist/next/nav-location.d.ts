import { type ReactNode } from "react";
/**
 * 셸(레이아웃)을 감싸 지금 위치를 Next 이동에 잇는다(usePathname · useSearchParams) — 셸 템플릿의 지금 메뉴 표시가 화면 이동을 따라간다.
 * 질의는 제 Suspense 경계 안에서 읽으므로 정적으로 미리 그리는 경로에서도 앱이 경계를 두지 않는다(next build가 그대로 통과)
 */
export declare function NextNavLocation({ children }: {
    children: ReactNode;
}): import("react").JSX.Element;
