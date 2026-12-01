import { type CountBy } from "../core/count-text.ts";
export type CountProps = {
    showCount?: boolean;
    /** 보이는 한도 — maxLength 없이 주면 넘겨 적고 오류 */
    countMax?: number;
    /** 한도에서 막는다 */
    maxLength?: number;
    /**
     * 세는 법(서버와 맞출 때) — 보이는 수와 막음이 함께 따른다. "utf16"(기본 — 브라우저 maxlength와 같음) ·
     * "codepoint"(코드 포인트) · "grapheme"(보이는 글자 — 👍🏽 · 🇰🇷 · 가족 그림이 1) · 함수(W2 D2 23)
     */
    countBy?: CountBy;
};
export declare function isOverCount(text: string, { showCount, countMax, maxLength, countBy }: CountProps): boolean;
export declare function CharacterCount({ id, text, countMax, maxLength, countBy, say, }: Omit<CountProps, "showCount"> & {
    id: string;
    text: string;
    say: (text: string) => void;
}): import("react").JSX.Element;
