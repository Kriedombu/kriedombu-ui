import { ToastQueue } from "@heroui/react";
import type { ReactNode } from "react";
import type { ScopeValue } from "../core/scope.tsx";
export type ToastKind = "success" | "danger" | "warning" | "info";
export type ToastOptions = {
    description?: ReactNode;
    link?: {
        href: string;
        label: string;
    };
    /** 닫힐 때까지 ms — 성공 · 정보 · 주의 3000, 위험 0(닫을 때까지) */
    timeout?: number;
    onClose?: () => void;
    /** 연 스코프의 밀도 — useNotify가 넣는다 */
    scope?: ScopeValue;
};
export type ToastContent = {
    kind: ToastKind;
    title: ReactNode;
    ms: number;
} & Pick<ToastOptions, "description" | "link" | "scope">;
export declare const toastQueue: () => ToastQueue<ToastContent>;
/** Toaster가 저를 적는다 — 둘이면 개발 때 알린다 */
export declare function registerToaster(id: string): () => void;
export declare const firstToaster: () => string | undefined;
export declare const subscribeToasters: (l: () => void) => () => void;
export declare function closeToasts(keys: readonly string[]): void;
/** 컴포넌트 밖에서도 호출한다 — 앱의 기본 밀도 */
export declare const notify: {
    success: (title: ReactNode, o?: ToastOptions) => string;
    danger: (title: ReactNode, o?: ToastOptions) => string;
    warning: (title: ReactNode, o?: ToastOptions) => string;
    info: (title: ReactNode, o?: ToastOptions) => string;
    close: (key: string) => void;
    clear: () => void;
};
