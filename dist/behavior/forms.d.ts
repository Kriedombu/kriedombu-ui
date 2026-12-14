/** 폼의 글 값 — 앞뒤 빈칸을 뗀다 */
export declare function fieldsOf(form: HTMLFormElement): (name: string) => string;
/** DOM 순서로 첫 오류 필드에 포커스 — 있으면 true. 필드의 [data-focus-target]이 먼저다 */
export declare function focusFirstError(form: HTMLElement | null): boolean;
