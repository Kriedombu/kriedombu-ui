import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
import { type StatusBadgeSize, type StatusTone } from "../status/StatusBadge.tsx";
export type CommandResult = {
    kind: "success" | "error";
    /** 오류에서 비우면 command.failed · command.failedBody */
    title?: ReactNode;
    text?: ReactNode;
    /** 성공 + 경고 — 일어났다. 경고는 한 줄로 덧붙인다 */
    warning?: ReactNode;
    /** 다음에 할 일 — 앱의 버튼 · 링크(화면 새로고침은 reload) */
    action?: ReactNode;
} & ({
    /** 있으면 다시 시도 — 같은 멱등성 키(104)는 쓰는 쪽 */
    retry?: () => void | Promise<unknown>;
    reload?: never;
} | {
    /**
     * 화면 새로고침(ReloadButton — 지금 주소의 문서를 다시 엶) — 다시 해도 소용없는 실패(모르는 거절 · 예상 밖 응답)에.
     * 다시 시도와 함께 두지 않는다
     */
    reload: true;
    retry?: never;
});
export type ShowResult = (result: CommandResult | null, options?: {
    /** 명령한 버튼이 사라질 때 — 슬롯으로 포커스. 그때는 포커스로만 읽힌다 */
    focus?: boolean;
    /** 슬롯이 둘일 때 — Slot의 id */
    slot?: string;
}) => void;
export declare function CommandResultProvider({ initial, children, }: {
    /** 미리 채움 — 저절로 읽히지 않는다 */
    initial?: CommandResult | null;
    children: ReactNode;
}): import("react").JSX.Element;
/** 결과를 슬롯에 놓는다 — null이면 비운다 */
export declare const useCommandResult: () => ShowResult;
/** 결과 슬롯 — 목록 위에 둔다. 늘 있어야 바뀔 때 읽힌다. 비었으면 흐름에서 빠진다 */
export declare function CommandResultSlot({ id, ...rest }: DomProps): import("react").JSX.Element;
/** 한 줄 상태 글 — 빈 때도 한 줄을 비워 두어 글이 떠도 아래를 밀지 않는다 */
export declare function StatusLine({ children, tone, size, ...rest }: DomProps & {
    children?: ReactNode;
    /** 주면 69 배지 형태 */
    tone?: StatusTone;
    /** 배지 크기(tone이 있을 때) — md(기본) · lg · xl(멀리서 읽는 상태 밴드) */
    size?: StatusBadgeSize;
}): import("react").JSX.Element;
