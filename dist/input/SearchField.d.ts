import { type DomProps } from "../core/dom-props.ts";
export type SearchFieldProps = DomProps & {
    layout?: "leading" | "inside";
    /** 검색 영역과 필드의 접근 가능한 이름(보이지 않음) */
    label: string;
    /** 걸린 검색어 */
    value?: string;
    /** 앞뒤 빈칸을 뗀 검색어와 종류(종류가 없으면 "") — 없으면 폼이 그대로 나간다 */
    onSearch?: (q: string, field: string) => void;
    /** 검색 종류 — inside 배치에서 필드 앞에. 첫 보기가 기본(「전체」) */
    fields?: readonly SearchKind[];
    /** 고른 종류(id) — 없으면 안에서 들고 첫 보기로 시작 */
    field?: string;
    onFieldChange?: (field: string) => void;
    /** 적는 대로(0.3초) — false면 Enter · 버튼으로만(삭제는 바로) */
    isInstant?: boolean;
    placeholder?: string;
    /** 개수 글 — aria-live 영역에 */
    resultText?: string;
    showResult?: boolean;
    isDisabled?: boolean;
    autoFocus?: boolean;
    /** 자바스크립트 없이 GET으로 갈 때 */
    name?: string;
    /** 폼이 GET으로 갈 주소 — onSearch가 없을 때만 폼이 그대로 나간다(검색어는 앞뒤 빈칸을 뗌 · keep은 숨은 값으로) */
    action?: string;
    keep?: Record<string, string | undefined>;
};
export type SearchKind = {
    id: string;
    label: string;
};
export declare function SearchField({ layout, label, value, onSearch, fields, field, onFieldChange, isInstant, placeholder, resultText, showResult, isDisabled, autoFocus, name, action, keep, ...rest }: SearchFieldProps): import("react").JSX.Element;
