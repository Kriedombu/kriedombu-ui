import { type RefObject } from "react";
export type NavigateMode = "push" | "replace";
export type Navigate = (href: string, mode: NavigateMode) => void;
/** 묻기 · 고름을 듣는 쪽(72 이동 막대) — 안내 창의 있고 없음(listeners — requestLeave가 셈)에는 들지 않는다 */
export type LeaveStep = "ask" | "stay" | "go";
/** 묻는 동안(ask) · 「계속 입력」(stay) · 「떠나기」(go) — 누른 이동이 묻는 동안 멈추고, 머물면 없던 일이 된다(W2 D2 100) */
export declare const watchLeaveSteps: (l: (step: LeaveStep) => void) => () => void;
export declare const subscribeLeave: (l: () => void) => () => void;
export declare const isAsking: () => boolean;
export declare const setNavigate: (fn: Navigate) => void;
export declare const leaveOpener: () => HTMLElement | null;
/** 바뀐 것이 있는 폼이 하나라도 있나 */
export declare const anyDirty: () => boolean;
/** 떠나기 — 바뀐 것이 있으면 묻고, 없으면 바로. 메뉴에서 부르면 메뉴가 다 닫힌 뒤 묻는다 */
export declare function requestLeave(go: () => void): void;
/** 앱 안 이동 — 더해 둔 기록 칸 위면 replace */
export declare function leaveTo(href: string): void;
/** 「계속 입력」 — 빠진 기록 칸을 다시 더한다 */
export declare function stayHere(): void;
/** 「떠나기」 */
export declare function goAway(): void;
/** 다른 안내가 떠 있는 동안 — 뒤로 가기에 안내를 겹치지 않는다 */
export declare function holdAsk(): () => void;
/** 처리 중인 동안 뒤로 가기를 막는다 — 창이 켜고 끈다 */
export declare function lockLeave(): () => void;
/** 링크 · 뒤로 가기를 본다 — LeaveGuard가 한 번 부른다 */
export declare function watchLeave(): () => void;
export type UseLeaveGuardOptions = {
    /** 칸 값이 처음 값과 다르면 바뀜 — 처음 값은 붙을 때 기억한다(안에서 조절되는 칸도 · 붙기 전 편집도 바뀜) */
    formRef: RefObject<HTMLFormElement | null>;
    fields: readonly string[];
    isDirty?: undefined;
} | {
    /** 조절된 폼 */
    isDirty: boolean;
    formRef?: undefined;
    fields?: undefined;
};
export declare function useLeaveGuard(options: UseLeaveGuardOptions): {
    /** 저장 뒤 그 화면에 머묾 — 안내를 끄고 더해 둔 칸을 걷는다 */
    clear: () => void;
    /** 안내만 끈다(문서를 새로 여는 길) */
    release: () => void | undefined;
    /** 저장 뒤 옮김(묻지 않음) */
    done: (href: string, mode?: NavigateMode, after?: () => void) => void;
};
