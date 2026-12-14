import { type DomProps } from "../core/dom-props.ts";
export type CodeBlockProps = DomProps & {
    /** 코드 — 보이는 글 그대로 복사된다 */
    children: string;
    /** 왼쪽 위 언어 이름(tsx · ts · css · bash · yaml …) */
    lang: string;
    /** 복사 버튼이 읽는 이름 — 기본 「<언어> 코드 복사」(보이는 글 「복사」를 담는다 · WCAG 2.5.3) */
    copyLabel?: string;
};
export declare function CodeBlock({ children, lang, copyLabel, ...rest }: CodeBlockProps): import("react").JSX.Element;
