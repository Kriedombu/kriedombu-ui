import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type ErrorStateProps = DomProps & {
    /** page 전체 페이지 가운데 · block 카드나 셸 안(왼쪽 + 점선 · 바탕 없음 — 놓인 서피스의 바탕) · card는 block 글에 Panel과 같은 서피스(바탕 · 실선 · radius — 패널이 늘어선 페이지에서 패널 한 칸 자리 · EmptyState card와 같음) */
    variant?: "page" | "block" | "card";
    code?: string | number;
    /** 제목 — 없으면 code 404 · 403 · 500의 기본 제목, 그 밖이면 기본 문구(errorState.unknown) */
    title?: string;
    /** 제목 아래 설명 — 없으면 code 404 · 403 · 500의 기본 설명, 그 밖이면 나오지 않음 */
    description?: string;
    /** 뒤로(테두리) → 다시 시도 · 홈으로(주) */
    actions?: ReactNode;
    /** 주면 다시 시도(9 RetryButton)를 버튼 그룹 끝에 그린다 — page는 primary 버튼 · block은 테두리. 연달아 누르면 쉬는 시간 */
    onRetry?: () => void | Promise<unknown>;
    /** 다시 시도 글 — 기본 retry.label */
    retryLabel?: string;
    /** 다시 시도 화살표의 위치 — start 글 앞 · end 글 뒤(9 RetryButton iconPlacement) */
    retryIconPlacement?: "start" | "end";
    level?: 1 | 2 | 3 | 4 | 5 | 6;
    /** 나중에 생긴 실패면 role="alert" */
    live?: boolean;
    /** 제목 위 작은 글(4A 완료 형태의 「접수번호 A-012」 — --x · muted · tabular-nums). 큰 숫자(code)와 함께 쓰지 않는다 */
    overline?: ReactNode;
    /** page를 셸(헤더 · 사이드바) 안에 놓을 때 — 전체 높이 대신 최소 높이 420(70 4A) */
    inShell?: boolean;
    /** 덧붙임 — 설명 아래 · 버튼 그룹 위(성공 + 경고의 65 얼럿 · 불러오는 중의 71 등) */
    children?: ReactNode;
    /** 그려지면 제목에 포커스(tabIndex -1) — 전체 페이지 안내(05 정한 것 34 「4A는 제목에 포커스」) · 앱 오류 화면(error.tsx · global-error.tsx · not-found.tsx).
     *  그리다 던져 화면이 바뀌면 누른 버튼이 사라져 포커스가 body로 떨어지고 스크린 리더는 말하지 않는다(세 엔진 잼) */
    focusTitle?: boolean;
};
export declare function ErrorState({ variant, code, title, description, actions, onRetry, retryLabel, retryIconPlacement, level, live, overline, inShell, children, focusTitle, ...rest }: ErrorStateProps): import("react").JSX.Element;
