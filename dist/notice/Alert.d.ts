import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type AlertTone = "info" | "success" | "warning" | "danger";
export type AlertProps = DomProps & {
    tone?: AlertTone;
    title: ReactNode;
    description?: ReactNode;
    /** 설명 아래 — AlertActions · AlertList · AlertRejects */
    children?: ReactNode;
    /** 나중에 생기는 얼럿만 — 처음부터 그려진 것은 역할이 없다(명세 50 공통 라) */
    live?: "status" | "alert";
};
/** 안쪽 — 오류 요약 · 명령 결과가 제목과 설명의 id를 준다 */
export declare function AlertFrame({ tone, title, description, children, live, titleId, descriptionId, titleAs, ...rest }: AlertProps & {
    titleId: string;
    descriptionId?: string;
    /** 제목을 제목(heading)으로 — 오류 요약(GOV.UK h2) */
    titleAs?: "h2";
}): import("react").JSX.Element;
/** 화면 안에 남는 얼럿 — 닫기 버튼이 없다(규칙 18) */
export declare function Alert(props: AlertProps): import("react").JSX.Element;
/** 얼럿 안 버튼 그룹 */
export declare function AlertActions({ children, ...rest }: DomProps & {
    children: ReactNode;
}): import("react").JSX.Element;
/** 얼럿 안 목록 — 앞 점 없음. 없으면 그리지 않는다 */
export declare function AlertList({ items, ...rest }: DomProps & {
    /** 목록 항목 — 앞 점 없는 목록. 빈 배열이면 아무것도 그리지 않음 */
    items: readonly ReactNode[];
}): import("react").JSX.Element | null;
export type AlertReject = {
    id: string;
    /** 「이름 — 이유」 */
    text: ReactNode;
    onRemove: () => void;
} & ({
    /** 버튼의 읽는 이름 — 보이는 글 「제거」를 품는다 */
    removeLabel: string;
    name?: string;
} | {
    removeLabel?: undefined;
    /** 주면 읽는 이름을 만든다(『이름』 품목 제거) */
    name: string;
});
export type AlertRejectsProps = DomProps & {
    /** 항목마다 글과 「제거」 버튼 — 누른 항목이 사라지면 다음(없으면 앞) 항목의 버튼으로, 다 사라지면 그룹으로 포커스 */
    items: readonly AlertReject[];
    onRemoveAll?: () => void;
    /** 기본 「담지 못한 품목 n개 제거」 */
    removeAllLabel?: string;
};
/** 항목마다 이유와 「제거」 — 누른 항목이 사라지면 다음(없으면 앞) 항목의 버튼으로, 항목이 없으면 그룹으로 포커스 */
export declare function AlertRejects({ items, onRemoveAll, removeAllLabel, ...rest }: AlertRejectsProps): import("react").JSX.Element;
