export declare function useAttemptKey({ createKey }?: {
    createKey?: (() => string) | undefined;
}): {
    /** 이 내용으로 보낼 키 — 같은 시도면 같은 키 */
    keyFor(sig: string): string;
    /** 결과가 확정됐으면(성공 · 거절) 다음은 새 시도 */
    settle(definitive: boolean): void;
};
