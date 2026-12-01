/** 폼의 글 값 — 앞뒤 빈칸을 뗀다 */
export declare function fieldsOf(form: HTMLFormElement): (name: string) => string;
/** DOM 순서로 첫 오류 칸에 초점 — 있으면 true. 칸의 [data-focus-target]이 먼저다 */
export declare function focusFirstError(form: HTMLElement | null): boolean;
