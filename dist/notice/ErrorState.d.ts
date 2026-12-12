import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type ErrorStateProps = DomProps & {
    /** page 가운데 한 장 · block 카드나 셸 안(왼쪽 + 점선) */
    variant?: "page" | "block";
    code?: string | number;
    title?: string;
    description?: string;
    /** 뒤로(테두리) → 다시 시도 · 홈으로(주) */
    actions?: ReactNode;
    /** 주면 다시 시도(9 RetryButton)를 단추 줄 끝에 그린다 — page는 주 단추 · block은 테두리. 연달아 누르면 쉬는 시간(W2 D2 71) */
    onRetry?: () => void | Promise<unknown>;
    /** 다시 시도 글 — 기본 retry.label */
    retryLabel?: string;
    /** 다시 시도 화살표의 자리 — start 글 앞 · end 글 뒤(9 RetryButton iconPlacement · W2 D2 71) */
    retryIconPlacement?: "start" | "end";
    level?: 1 | 2 | 3 | 4 | 5 | 6;
    /** 나중에 생긴 실패면 role="alert" */
    live?: boolean;
    /** 제목 위 작은 글(4A 완료 꼴의 「접수번호 A-012」 — --x · muted · tabular-nums). 큰 숫자(code)와 함께 쓰지 않는다 */
    overline?: ReactNode;
    /** page를 셸(머리글 · 옆 막대) 안에 놓을 때 — 전체 높이 대신 최소 높이 420(70 4A) */
    inShell?: boolean;
    /** 덧붙임 — 설명 아래 · 단추 줄 위(성공 + 경고의 65 알림 · 불러오는 중의 71 등) */
    children?: ReactNode;
    /** 그려지면 제목에 초점(tabIndex -1) — 안내 한 장(05 정한 것 34 「4A는 제목에 초점」) · 앱 오류 화면(error.tsx · global-error.tsx · not-found.tsx).
     *  그리다 던져 화면이 바뀌면 누른 단추가 사라져 초점이 body로 떨어지고 낭독기는 말하지 않는다(세 엔진 잼 — 결정 198 ④ E4) */
    focusTitle?: boolean;
};
export declare function ErrorState({ variant, code, title, description, actions, onRetry, retryLabel, retryIconPlacement, level, live, overline, inShell, children, focusTitle, ...rest }: ErrorStateProps): import("react").JSX.Element;
