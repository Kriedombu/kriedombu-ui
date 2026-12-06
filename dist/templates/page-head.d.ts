import { type ReactNode } from "react";
import type { PageHeader, PageHeadSlots } from "./types.ts";
/** 행동 줄 — 보조가 있으면 ButtonGroup(주 단추가 처리 중이면 보조 잠김), 주 하나면 단추 하나 */
export declare function actionsOf({ primaryAction, secondaryActions, }: Pick<PageHeadSlots, "primaryAction" | "secondaryActions">): ReactNode;
/** 머리 줄 — 숨은 제목이면 h1 하나, 아니면 83 PageHead(상위 링크 · 제목 · 상태 · 설명 · 번호 · 행동) */
export declare function HeadSlot({ header, actions, }: {
    header?: PageHeader;
    actions?: ReactNode;
}): import("react").JSX.Element | null;
/** 머리 아래 알림 자리 — 비면(조각 안이 모두 비어도) 그리지 않음 */
export declare function NoticeSlot({ notice }: {
    notice?: ReactNode;
}): import("react").JSX.Element | null;
/** 불러오는 중이면 본문을 뼈대 묶음으로 — Polaris SkeletonPage 꼴(틀이 불러오는 중 꼴을 정함). 머리(header)가 없으면 제목 자리 뼈대(40%)를 본문 위에 */
export declare function BodySlot({ header, loading, children, }: {
    header?: PageHeader;
    loading?: PageHeadSlots["loading"];
    children: ReactNode;
}): string | number | bigint | boolean | Iterable<ReactNode> | Promise<string | number | bigint | boolean | import("react").ReactPortal | import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | import("react").JSX.Element | null | undefined;
