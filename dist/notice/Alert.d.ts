import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type AlertTone = "info" | "success" | "warning" | "danger";
export type AlertProps = DomProps & {
    tone?: AlertTone;
    title: ReactNode;
    description?: ReactNode;
    /** 설명 아래 — AlertActions · AlertList · AlertRejects */
    children?: ReactNode;
    /** 나중에 생기는 알림만 — 처음부터 그려진 것은 역할이 없다(명세 50 공통 라) */
    live?: "status" | "alert";
};
/** 안쪽 — 오류 요약 · 명령 결과가 제목과 설명의 id를 준다 */
export declare function AlertFrame({ tone, title, description, children, live, titleId, descriptionId, titleAs, ...rest }: AlertProps & {
    titleId: string;
    descriptionId?: string;
    /** 제목을 제목(heading)으로 — 오류 요약(GOV.UK h2) */
    titleAs?: "h2";
}): import("react").JSX.Element;
/** 화면 안에 남는 알림 — 닫기 단추가 없다(규칙 18) */
export declare function Alert(props: AlertProps): import("react").JSX.Element;
/** 알림 안 단추 줄 */
export declare function AlertActions({ children, ...rest }: DomProps & {
    children: ReactNode;
}): import("react").JSX.Element;
/** 알림 안 목록 — 앞 점 없음. 없으면 그리지 않는다 */
export declare function AlertList({ items, ...rest }: DomProps & {
    items: readonly ReactNode[];
}): import("react").JSX.Element | null;
export type AlertReject = {
    id: string;
    /** 「이름 — 까닭」 */
    text: ReactNode;
    onRemove: () => void;
} & ({
    /** 단추의 읽는 이름 — 보이는 글 「제거」를 품는다 */
    removeLabel: string;
    name?: string;
} | {
    removeLabel?: undefined;
    /** 주면 읽는 이름을 만든다(『이름』 품목 제거) */
    name: string;
});
export type AlertRejectsProps = DomProps & {
    items: readonly AlertReject[];
    onRemoveAll?: () => void;
    /** 기본 「담지 못한 품목 n개 제거」 */
    removeAllLabel?: string;
};
/** 줄마다 까닭과 「제거」 — 누른 줄이 사라지면 다음(없으면 앞) 줄의 단추로, 줄이 없으면 묶음으로 초점 */
export declare function AlertRejects({ items, onRemoveAll, removeAllLabel, ...rest }: AlertRejectsProps): import("react").JSX.Element;
