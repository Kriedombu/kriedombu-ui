export type SizeEntries = readonly ResizeObserverEntry[];
/** targets를 감시해 크기가 바뀌면 다음 프레임에서 onResize(요소마다 마지막 알림). 돌려준 함수로 끊는다 */
export declare function observeSize(targets: Element | Iterable<Element>, onResize: (entries: SizeEntries) => void, options?: ResizeObserverOptions): () => void;
