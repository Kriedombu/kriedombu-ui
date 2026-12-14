export type SaveErrors = Record<string, string>;
export type SaveProblem = {
    title: string;
    detail?: string;
    code?: string;
};
export type SaveResult = {
    ok: true;
    warning?: SaveProblem;
} | {
    ok: false;
    problem?: SaveProblem;
    errors?: SaveErrors;
    /** 끊김 · 5xx — 같은 키로 다시 보낼 만한 것 */
    isRetryable?: boolean;
};
export type SaveNotice = {
    tone: "danger" | "warning";
    title: string;
    text?: string;
    retry?: boolean;
};
export declare function useSave<B>({ send, doneMessage, failed, refresh, focus, onReject, }: {
    send: (body: B, key: string) => Promise<SaveResult>;
    /** 성공 토스트의 글 */
    doneMessage?: string;
    /** send가 던졌을 때의 글 — 앱의 문구 */
    failed: SaveProblem;
    /** 성공 뒤 값을 다시 받기(앱의 router.refresh) */
    refresh?: () => void;
    /** 오류가 있을 때 포커스 — 첫 필드 또는 오류 요약(앱이 요약에 준다) */
    focus?: "field" | "summary";
    /** 거절을 앱이 먼저 본다 — true를 돌려주면 얼럿을 띄우지 않는다(화면을 옮긴 때 등) */
    onReject?: (problem: SaveProblem) => boolean | void;
}): {
    errors: SaveErrors;
    setErrors: import("react").Dispatch<import("react").SetStateAction<SaveErrors>>;
    isPending: boolean;
    result: SaveNotice | null;
    setResult: import("react").Dispatch<import("react").SetStateAction<SaveNotice | null>>;
    run: (form: HTMLFormElement | null, read: (errs: SaveErrors) => B, afterOk?: () => void) => Promise<void>;
};
