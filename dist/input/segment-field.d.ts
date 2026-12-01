import { type RefObject } from "react";
export declare function SegmentInput({ onStatus, }: {
    onStatus: (status: string | null) => void;
}): import("react").JSX.Element;
export declare function useSegmentValue<T>({ value, defaultValue, read, write, isOutside, onChange, form, rootRef, }: {
    value?: string;
    defaultValue: string;
    /** 못 읽는 글은 null */
    read: (text: string) => T | null;
    write: (v: T) => string;
    isOutside: (text: string) => boolean;
    onChange?: (v: string) => void;
    form?: string;
    rootRef: RefObject<HTMLElement | null>;
}): {
    ready: boolean;
    inner: T | null;
    setInner: import("react").Dispatch<import("react").SetStateAction<T | null>>;
    text: string;
    onStatus: (status: string | null) => void;
    isIncomplete: boolean;
    isOutOfRange: boolean;
    onFocus: () => void;
    onBlur: () => void;
};
