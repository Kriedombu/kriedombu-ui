export declare function useInstantSearch<T>({ rows, total, size, currentQ, localMatch, onServer, }: {
    rows: T[];
    total: number;
    size: number;
    /** 주소의 검색어(서버가 이미 거른 글) */
    currentQ: string | undefined;
    /** 브라우저에서 비교 — null이면 늘 서버 */
    localMatch: ((row: T, q: string) => boolean) | null;
    /** 서버 질의(주소 바꾸기) */
    onServer: (q: string) => void;
}): {
    rows: T[];
    total: number;
    /** 브라우저에서 거르는 중인 글(없으면 "") */
    localQ: string;
    onInput: (q: string) => void;
    /** Enter · 「검색」 · 지우기 — 브라우저 거르기를 지운다(기다리던 입력 질의는 ToolbarSearch가 버린다) */
    cancel: () => void;
};
/** 검색 필드 고르기 상태 — 주소의 field로 시작하고 주소가 바뀌면 따라간다. 필드만 바꿀 때는 주소에 포함하지 않는다 */
export declare function useSearchField(urlField: string | undefined, all?: string): {
    value: string;
    /** 비교 함수에 전달할 필드(「전체」면 없음) */
    field: string | undefined;
    patch: (f?: string) => {
        field: string | null;
    };
    /** 필드를 바꿈 — 검색어(q)가 비었으면 필드만 · 있으면 그 필드로 다시 거름(go — 주소 replace) */
    change: (f: string, q: string, go: (p: {
        q: string;
        field: string | null;
    }) => void) => void;
};
