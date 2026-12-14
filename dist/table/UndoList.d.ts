import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type UndoItem = {
    id: string;
    /** 알림과 버튼 이름 */
    label: string;
    content: ReactNode;
};
export type UndoListProps = DomProps & {
    items: readonly UndoItem[];
    /** 목록 이름 */
    label: string;
    /** grid = 셀 아래 버튼 */
    layout?: "list" | "grid";
    /** 서버에 알림 — 실패하면 되돌리는 일은 앱(items를 다시 전달) */
    /** false(약속이면 false로 풀림)를 돌려주면 서버가 거절한 것 — 그 항목을 복원한다 */
    onRemove?: (id: string) => void | boolean | Promise<void | boolean>;
    onUndo?: (id: string) => void;
    /** 다 지웠을 때(자리의 글이 남아 있는 동안은 나오지 않음) */
    empty?: ReactNode;
};
export declare function UndoList({ items, label, layout, onRemove, onUndo, empty, ...rest }: UndoListProps): import("react").JSX.Element;
