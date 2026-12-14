import { type RefObject } from "react";
import { type CountBy } from "../core/count-text.ts";
type TextEl = HTMLInputElement | HTMLTextAreaElement;
/**
 * 한도를 넘긴 글에서 새로 들어온 쪽만 줄인다 — 앞에 있던 글은 자르지 않는다.
 * 줄일 때는 보이는 글자(grapheme cluster) 하나씩 — 이모지 시퀀스(👍🏽 · 👨‍👩‍👧 · 🇰🇷) · 풀어 쓴 한글을 중간에서 자르지 않는다
 */
export declare function clampInserted(prev: string, next: string, max: number, count: (v: string) => number): {
    text: string;
    caret: number;
};
export declare function useFieldText({ value, defaultValue, onChange, inputRef, maxLength, countBy, }: {
    value?: string;
    defaultValue?: string;
    onChange?: (v: string) => void;
    inputRef: RefObject<TextEl | null>;
    maxLength?: number;
    countBy?: CountBy;
}): {
    text: string;
    /** 텍스트 필드의 onChange — 조합 중에는 한도를 막지 않는다(05 20-30) */
    change: (v: string) => void;
    composition: {
        onCompositionStart: () => void;
        onCompositionEnd: (e: {
            target: EventTarget;
        }) => void;
    };
    /** 브라우저가 막을 수 있는 한도 — 세는 법을 바꾸면 브라우저에 맡기지 않는다 */
    nativeMaxLength: number | undefined;
};
export {};
