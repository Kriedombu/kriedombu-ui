import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type LineCardLine = {
    id: string;
    name: string;
};
type Result = boolean | void;
export type LineCardListProps = DomProps & {
    /** 목록 이름 */
    label: string;
    lines: readonly LineCardLine[];
    renderLine: (line: LineCardLine) => ReactNode;
    /** false(또는 던짐)면 항목을 남기고 실패 메시지를 보인다 */
    onRemove: (id: string) => Promise<Result> | Result;
    /** false(또는 던짐)면 복원하지 않고 실패를 얼럿에 보인다(05 30-17) */
    onUndo: (id: string) => Promise<Result> | Result;
    /** 저장 중인 항목 — 모든 항목의 수량은 읽기 전용(앱이 useLineCard().isBusy로), 삭제는 aria-disabled(05 30-16) */
    busyId?: string | null;
    /** 항목이 0개일 때 목록 대신 그릴 것 — 기본값 없음(주지 않으면 비어 있다) */
    empty?: ReactNode;
};
/** 항목 안에서 — 저장 중인지(수량 필드를 읽기 전용으로) */
export declare function useLineCard(): {
    isBusy: boolean;
    name: string;
};
export declare function LineCardList({ label, lines, renderLine, onRemove, onUndo, busyId, empty, ...rest }: LineCardListProps): import("react").JSX.Element;
export type LineCardProps = DomProps & {
    /** 사진(89) */
    media?: ReactNode;
    /** 작은 번호(상품 코드) */
    code?: ReactNode;
    /** 항목 이름 — href가 있으면 링크 */
    title: ReactNode;
    /** 주면 이름이 그 주소로 가는 앱 링크 */
    href?: string;
    /** 이름 아래 보조 글 */
    description?: ReactNode;
    /** 표시 줄(반품 불가 등) */
    mark?: ReactNode;
    /** 이름 아래 안내 한 줄 — tone(warning · danger) 아이콘과 글. danger면 항목 전체가 문제 상태(data-bad) */
    notice?: {
        tone: "warning" | "danger";
        text: ReactNode;
    };
    /** 저장 실패 메시지 — 다시 시도는 실패한 그 값을 다시 보낸다 */
    error?: {
        title: ReactNode;
        text?: ReactNode;
        onRetry?: () => void;
    };
    /** 수량 필드(16) */
    quantity?: ReactNode;
    /** 맞춤 안내(정중히 읽음) */
    adjusted?: ReactNode;
    amount?: ReactNode;
};
export declare function LineCard({ media, code, title, href, description, mark, notice, error, quantity, adjusted, amount, ...rest }: LineCardProps): import("react").JSX.Element;
export {};
