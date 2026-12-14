/** 화면을 덮는 오버레이 — 드로어 · 시트 · 입력 다이얼로그도 */
export declare const OVERLAY_SLOTS: readonly ["confirm-dialog", "form-dialog", "drawer", "bottom-sheet"];
/** 열린 메뉴가 다 닫힌 뒤에 fn(20프레임까지). 돌려준 함수로 취소 */
export declare function afterMenusClose(fn: () => void): () => void;
export declare const isMovingFocus: () => boolean;
/** 본문 — 포커스가 갈 곳을 잃었을 때 */
export declare const focusMain: () => void | undefined;
export type GiveBack = {
    /** 이 오버레이가 문서에서 빠지기를 기다린다(null이면 기다리지 않음). 주지 않으면 뜬 오버레이(오버레이 슬롯)가 다 없어지기를 — 60프레임까지(05 60·70-18) */
    overlay?: Element | null;
    /** 갈 위치 — 그때 고른다. 쓸 수 없으면 본문 */
    target: () => HTMLElement | null | undefined;
    /** react-aria가 오버레이가 열릴 때 기억했다가 돌려주는 위치 — 포커스가 거기 있으면(사람이 움직이지 않았으면) 되돌림이 맡은 것으로 본다 */
    restored?: HTMLElement | null;
    /** 연 위치 — 닫힌 뒤 3초 안에 사라지면 포커스를 잃지 않게 본다 */
    watch?: HTMLElement | null;
    /** 앱이 호출함 — 오버레이가 스스로 돌려주는 포커스보다 앞선다 */
    isApp?: boolean;
};
/**
 * 오버레이가 닫힌 뒤 포커스를 한 번 준다(56-59 · 앱 · 61 · 66이 함께 쓰는 하나의 길 — 05 「동작」 102).
 * 그사이 사람이나 앱이 포커스를 옮겼으면 빼앗지 않는다(05 56). 다음 프레임에는 포커스를 잃었을 때만 한 번 더 준다 —
 * react-aria가 돌려주는 동작은 오버레이가 빠진 첫 프레임에 우리 뒤에 오고, 그때 포커스가 body가 아니면 아무것도 하지 않는다
 */
export declare function giveFocusBack({ overlay, target, restored, watch, isApp, }: GiveBack): void;
/**
 * 오버레이가 닫힌 뒤 연 위치로 포커스(앱이 호출). overlay를 주면 그 오버레이가 사라지기만 기다린다(오버레이 위의 오버레이 — 05 60·70-18).
 * 연 위치가 사라졌으면 본문으로. 그사이 사람이 옮긴 포커스는 빼앗지 않는다
 */
export declare function refocusAfterOverlay(opener: HTMLElement | null | undefined, overlay?: Element | null): void;
