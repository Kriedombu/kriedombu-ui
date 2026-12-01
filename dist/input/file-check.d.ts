/** 1240000 → 「1.2MB」 */
export declare function formatBytes(n: number): string;
/** input accept 규칙(.확장자 · 형식/* · 형식/세부)에 맞나 */
export declare function isAccepted(file: File, accept: string): boolean;
export type FileRules = {
    accept?: string;
    /** 형식 오류 글에 쓸 이름 — 없으면 accept */
    acceptLabel?: string;
    /** 한 파일 최대 크기(바이트) */
    maxSize?: number;
};
type Copy = {
    wrongType: (kinds: string, name: string) => string;
    tooBig: (max: string, name: string, size: string) => string;
    blank: (name: string) => string;
};
/** 받을 수 있으면 null, 아니면 까닭 */
export declare function fileProblem(f: File, { accept, acceptLabel, maxSize }: FileRules, copy: Copy): string | null;
/** 입력에 파일을 넣는다 — 폼 데이터에 실리게(놓은 것 · 앞 파일 되살리기) */
export declare function putFiles(input: HTMLInputElement, files: readonly File[]): void;
/** 놓은 것 — 폴더는 이름만 */
export declare function readDrop(dt: DataTransfer): {
    files: File[];
    folders: string[];
};
export {};
