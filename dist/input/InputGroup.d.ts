import type { ReactNode, Ref } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type InputGroupProps = DomProps & {
    prefix?: ReactNode;
    suffix?: ReactNode;
    /** 앞 붙임의 id(이름에 잇는다) · 뒤 붙임의 id(설명에 잇는다) */
    prefixId?: string;
    suffixId?: string;
    /** 빈 입력의 안내 글 — children을 주면 쓰지 않음 */
    placeholder?: string;
    inputRef?: Ref<HTMLInputElement>;
    /** 라벨 필드(13) 없이 혼자 쓸 때 안쪽 입력의 읽는 이름 — 필드 안에서는 필드의 라벨이 잇는다(05-사람 14) */
    inputLabel?: string;
    /** 수 — 오른쪽 맞춤 · 같은 너비 숫자 */
    isNumeric?: boolean;
    /** 글 붙임과 입력 사이의 선 — 금액의 단위(15)는 없다 */
    hasLine?: boolean;
    /** 필드가 비활성 — 흐린 붙임이 쓸 수 없는 필드의 글임을 알린다(흐림은 필드가) */
    isDisabled?: boolean;
    /** 입력 대신 그릴 것(react-aria Input) — 주지 않으면 감싼 TextField의 입력 */
    children?: ReactNode;
};
export declare const isAffixText: (v: ReactNode) => v is string | number;
export declare function InputGroup({ prefix, suffix, prefixId, suffixId, placeholder, inputRef, inputLabel, isNumeric, hasLine, isDisabled, children, ...rest }: InputGroupProps): import("react").JSX.Element;
