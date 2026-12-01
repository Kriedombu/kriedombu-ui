/** 화면을 덮는 창 — 서랍 · 시트 · 입력 창도 */
export declare const OVERLAY_SLOTS: readonly ["confirm-dialog", "form-dialog", "drawer", "bottom-sheet"];
/** 열린 메뉴가 다 닫힌 뒤에 fn(20프레임까지). 돌려준 함수로 취소 */
export declare function afterMenusClose(fn: () => void): () => void;
export declare const isMovingFocus: () => boolean;
/** 본문 — 초점이 갈 곳을 잃었을 때 */
export declare const focusMain: () => void | undefined;
export type GiveBack = {
    /** 이 창이 문서에서 빠지기를 기다린다(null이면 기다리지 않음). 주지 않으면 뜬 창(창 슬롯)이 다 없어지기를 — 60프레임까지(05 60·70-18) */
    overlay?: Element | null;
    /** 갈 자리 — 그때 고른다. 쓸 수 없으면 본문 */
    target: () => HTMLElement | null | undefined;
    /** react-aria가 창이 열릴 때 기억했다가 돌려주는 자리 — 초점이 거기 있으면(사람이 움직이지 않았으면) 되돌림의 몫으로 본다 */
    restored?: HTMLElement | null;
    /** 연 자리 — 닫힌 뒤 3초 안에 사라지면 초점을 잃지 않게 본다 */
    watch?: HTMLElement | null;
    /** 앱이 부름 — 창이 스스로 돌려주는 초점보다 앞선다 */
    isApp?: boolean;
};
/**
 * 창이 닫힌 뒤 초점을 한 번 준다(56-59 · 앱 · 61 · 66이 함께 쓰는 하나의 길 — 05 「동작」 102).
 * 그사이 사람이나 앱이 초점을 옮겼으면 빼앗지 않는다(05 56). 다음 프레임에는 초점을 잃었을 때만 한 번 더 준다 —
 * react-aria가 돌려주는 동작은 창이 빠진 첫 프레임에 우리 뒤에 오고, 그때 초점이 body가 아니면 아무것도 하지 않는다
 */
export declare function giveFocusBack({ overlay, target, restored, watch, isApp, }: GiveBack): void;
/**
 * 창이 닫힌 뒤 연 자리로 초점(앱이 부름). overlay를 주면 그 창이 사라지기만 기다린다(창 위의 창 — 05 60·70-18).
 * 연 자리가 사라졌으면 본문으로. 그사이 사람이 옮긴 초점은 빼앗지 않는다
 */
export declare function refocusAfterOverlay(opener: HTMLElement | null | undefined, overlay?: Element | null): void;
