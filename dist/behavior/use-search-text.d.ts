/** 입력이 멈춘 뒤 알리기까지 */
export declare const SEARCH_DEBOUNCE_MS = 300;
export declare function useSearchText({ value, field, onInstant, debounceMs, }: {
    /** 밖 값(주소의 검색어) — 처음 값이자 따라갈 값 */
    value: string | undefined;
    /** 지금 고른 검색 필드(없으면 "") — 같은 값 판단에 함께 */
    field?: string;
    /** 멈춘 뒤 · flush · changeField 때 호출한다 — 없으면 알리지 않는다(글만 맞춤) */
    onInstant?: (q: string, field: string) => void;
    debounceMs?: number;
}): {
    /** 필드 글(제어 값) */
    text: string;
    /** 입력 칸에 */
    inputRef: import("react").RefObject<HTMLInputElement | null>;
    /** 입력 칸 onChange — 글을 바꾸고 멈춘 뒤 알림을 예약 */
    onChange: (v: string) => void;
    /** 입력 칸 onCompositionEnd — 조합이 끝난 글로 한 번 더 예약(같은 값은 한 번) */
    onCompositionEnd: (e: {
        currentTarget: {
            value: string;
        };
    }) => void;
    /** 지금 바로 알림(Enter) — 기다리던 것을 지금 · 같은 값이면 호출하지 않는다 */
    flush: () => void;
    /** 필드를 바꿈 — 지금 글로 바로 알림 */
    changeField: (next: string) => void;
    /** 지우기 — 글을 비우고 바로 알림 */
    clear: () => void;
    /** 기다리던 알림을 버리고 q를 이미 보낸 것으로(쓰는 쪽이 따로 보냈을 때 — 제출 · 지우기) */
    cancel: (q?: string) => void;
};
