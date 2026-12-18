import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type AddressValue = {
    zip: string;
    address: string;
    detail: string;
};
export type Postcode = {
    /** 잠긴 필드에 포커스가 오면 — 다이얼로그를 미리 로드해 둔다 */
    preload?: () => void;
    /** 다이얼로그가 뜨면 이행, 로드하지 못하면 거절. 고르면 done, 고르지 않고 닫으면 closed */
    open: (done: (zip: string, address: string) => void, closed: () => void) => Promise<void>;
};
export type AddressFieldsProps = DomProps & {
    value?: AddressValue;
    defaultValue?: AddressValue;
    /** 우편번호 · 주소 · 상세 주소 가운데 하나가 바뀔 때 세 칸을 함께 담은 새 값 — 검색 다이얼로그에서 고르면 우편번호 · 주소가 한 번에 */
    onChange?: (v: AddressValue) => void;
    postcode: Postcode;
    /** false(회사 주소) — 주소 필드는 눌러도 열리지 않고 Tab에서 빠진다 */
    addressOpensSearch?: boolean;
    errors?: {
        zip?: ReactNode;
        address?: ReactNode;
        detail?: ReactNode;
    };
    /** 폼 이름 */
    names?: {
        zip: string;
        address: string;
        detail: string;
    };
    form?: string;
    /** 주소 필드의 라벨(회사 꼴은 앱의 글) */
    addressLabel?: string;
    /** 길이 상한 — 앱 */
    maxLengths?: {
        address?: number;
        detail?: number;
    };
    isRequired?: boolean;
    isDisabled?: boolean;
    isReadOnly?: boolean;
    /** 저장 중 — 모양 그대로, 다이얼로그가 열리지 않는다 */
    isPending?: boolean;
};
export declare function AddressFields({ value: controlled, defaultValue, onChange, postcode, addressOpensSearch, errors, names, form, addressLabel, maxLengths, isRequired, isDisabled, isReadOnly, isPending, ...rest }: AddressFieldsProps): import("react").JSX.Element;
