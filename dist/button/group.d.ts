import { type ReactNode } from "react";
type GroupItem = {
    isPending: boolean;
    isMain: boolean;
};
export declare function GroupItemProvider({ isPending, isMain, children, }: GroupItem & {
    children: ReactNode;
}): import("react").JSX.Element;
/** 버튼 — 자기 처리 중이 앞선다 */
export declare function useGroupItem(own: {
    isPending?: boolean;
    isDisabled?: boolean;
}): {
    isPending?: boolean;
    isDisabled?: boolean;
};
/** 링크 — 그룹이 처리 중이면 늘 잠긴다(05 10-4) */
export declare const useGroupLocked: () => boolean;
export {};
