import { type RefObject } from "react";
export declare function useFieldLive(rootRef: RefObject<HTMLElement | null>, noteId: string, hasError: boolean): {
    live: string;
    say: (text: string) => void;
};
