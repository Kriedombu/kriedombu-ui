import { type ReactNode } from "react";
import { type ContainerSize } from "../layout/Container.tsx";
import type { PageAction, PageHeader, PageHeadSlots, SecondaryAction } from "./types.ts";
type AnyAction = PageAction | SecondaryAction;
export declare function actionOf(a: AnyAction, variant: "primary" | "outline", printIcon: boolean, key: string): import("react").JSX.Element;
/** 행동 줄 — 보조가 있으면 ButtonGroup(주 단추가 처리 중이면 보조 잠김), 주 하나면 단추 하나. fold면 넘친 보조를 「더보기」로 접는다 */
export declare function actionsOf({ primaryAction, secondaryActions, fold, }: Pick<PageHeadSlots, "primaryAction" | "secondaryActions"> & {
    fold?: boolean;
}): ReactNode;
/** 머리 줄 — 숨은 제목이면 h1 하나, 아니면 83 PageHead(상위 링크 · 제목 · 상태 · 설명 · 번호 · 행동) */
export declare function HeadSlot({ header, actions, }: {
    header?: PageHeader;
    actions?: ReactNode;
}): import("react").JSX.Element | null;
/** 띠 머리(header.band — 결정 161 G4-1 · 5 · 7) — 틀 맨 위 화면 폭 띠(바탕 accent-soft · 위아래 --sec) 안에 본문과 같은 쪽 폭(Container)의 머리 줄.
 *  column은 폼 한 열(560)의 자리 — 띠 안 머리도 본문 열과 같은 왼쪽 선. 숨은 제목이면 띠는 남기고(상태가 바뀌어도 띠 자리 그대로) 상위 링크만 보인다 */
export declare function BandHead({ header, actions, width, column, }: {
    header: PageHeader;
    actions?: ReactNode;
    width: ContainerSize;
    column?: "start" | "center";
}): import("react").JSX.Element;
/** 띠 머리가 있으면 [띠 + 쪽] 두 형제(띠는 Container 밖 — 화면 폭), 없으면 쪽만 */
export declare function Banded({ band, children, }: {
    band: ReactNode;
    children: ReactNode;
}): string | number | bigint | boolean | Iterable<ReactNode> | Promise<string | number | bigint | boolean | import("react").ReactPortal | import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | import("react").JSX.Element | null | undefined;
/** 머리 아래 알림 자리 — 비면(조각 안이 모두 비어도) 그리지 않음 */
export declare function NoticeSlot({ notice }: {
    notice?: ReactNode;
}): import("react").JSX.Element | null;
/** 불러오는 중이면 본문을 뼈대 묶음으로 — Polaris SkeletonPage 꼴(틀이 불러오는 중 꼴을 정함). 머리(header)가 없으면 제목 자리 뼈대(40%)를 본문 위에 */
export declare function BodySlot({ header, titled, loading, children, }: {
    header?: PageHeader;
    /** 제목이 머리 밖(첫 화면 띠 hero)에 이미 있음 — 제목 자리 뼈대를 그리지 않는다 */
    titled?: boolean;
    loading?: PageHeadSlots["loading"];
    children: ReactNode;
}): string | number | bigint | boolean | Iterable<ReactNode> | Promise<string | number | bigint | boolean | import("react").ReactPortal | import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | import("react").JSX.Element | null | undefined;
export {};
