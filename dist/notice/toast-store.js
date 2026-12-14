"use client";
// 토스트 저장소 하나(명세 50 공통 다) — 패키지 사본이 둘이어도 전역 열쇠로 하나만 둔다. 사본이 둘이면 개발 때 알린다
import { ToastQueue } from "@heroui/react";
import { UNSTABLE_ToastQueue as BaseQueue } from "react-aria-components/Toast";
const KEY = Symbol.for("kriedombu-ui.toast");
const ME = import.meta.url;
const isDev = () => process.env.NODE_ENV !== "production" && typeof window !== "undefined";
let warned = false;
function store() {
    const g = globalThis;
    const had = g[KEY];
    if (had) {
        if (had.owner !== ME && !warned && isDev()) {
            warned = true;
            console.error("kriedombu-ui: 패키지가 중복으로 로드되어 토스트 저장소를 나눠 씁니다. 피어로 하나만 설치해 주십시오.");
        }
        return had;
    }
    return (g[KEY] = {
        queue: new ToastQueue(),
        owner: ME,
        toasters: [],
        listeners: new Set(),
    });
}
export const toastQueue = () => store().queue;
/** Toaster가 저를 적는다 — 둘이면 개발 때 알린다 */
export function registerToaster(id) {
    const s = store();
    s.toasters.push(id);
    if (s.toasters.length > 1 && isDev())
        console.error("kriedombu-ui: <Toaster />가 둘 이상입니다. 앱 루트에 하나만 두십시오.");
    s.listeners.forEach((l) => l());
    return () => {
        s.toasters.splice(s.toasters.indexOf(id), 1);
        s.listeners.forEach((l) => l());
    };
}
export const firstToaster = () => store().toasters[0];
export const subscribeToasters = (l) => {
    const s = store();
    s.listeners.add(l);
    return () => {
        s.listeners.delete(l);
    };
};
/** 앞의 몇 개만 나가는 모션을 한다 — 뒤에 숨은 것까지 하면 백 개에서 화면이 멎고 웹킷은 React의 겹친 갱신 한도(50)에 걸린다(실측) */
const ANIMATED = 10;
export function closeToasts(keys) {
    const { queue } = store();
    const now = queue.visibleToasts.map((t) => t.key);
    for (const key of keys)
        if (now.indexOf(key) < ANIMATED)
            queue.close(key);
        else
            BaseQueue.prototype.close.call(queue.getQueue(), key);
}
const show = (kind, title, { description, link, timeout, onClose, scope } = {}) => 
// 서버의 전역은 요청끼리 나눠 쓰므로 담지 않는다
typeof window === "undefined"
    ? ""
    : store().queue.add({
        kind,
        title,
        description,
        link,
        scope,
        ms: timeout ?? (kind === "danger" ? 0 : 3000),
    }, 
    // 시계는 토스트 안의 남은 시간 진행 바 하나 — 큐의 시계는 끈다
    { timeout: 0, onClose });
/** 컴포넌트 밖에서도 호출한다 — 앱의 기본 밀도 */
export const notify = {
    success: (title, o) => show("success", title, o),
    danger: (title, o) => show("danger", title, o),
    warning: (title, o) => show("warning", title, o),
    info: (title, o) => show("info", title, o),
    close: (key) => store().queue.close(key),
    clear: () => closeToasts(store().queue.visibleToasts.map((t) => t.key)),
};
