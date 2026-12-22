import { type ReactNode } from "react";
import { type ContainerSize } from "../layout/Container.tsx";
import type { PageAction, PageHeader, PageHeadSlots, SecondaryAction } from "./types.ts";
type AnyAction = PageAction | SecondaryAction;
export declare function actionOf(a: AnyAction, variant: "primary" | "outline", printIcon: boolean, key: string, 
/** 이유 글의 id — 있으면 흐린 채 포커스를 받는 비활성(aria-disabled · aria-describedby) */
reasonId?: string): import("react").JSX.Element;
/** 액션 바 — 보조가 있으면 ButtonGroup(primary 버튼이 처리 중이면 보조 잠김), 주 하나면 버튼 하나. fold면 넘친 보조를 「더보기」로 접는다(보조 둘 이상일 때만) */
export declare function actionsOf({ primaryAction, secondaryActions, fold, }: Pick<PageHeadSlots, "primaryAction" | "secondaryActions"> & {
    fold?: boolean;
}): ReactNode;
/** 헤더 행 — 숨은 제목이면 h1 하나, 아니면 83 PageHead(상위 링크 · 제목 · 상태 · 설명 · 번호 · 액션) */
export declare function HeadSlot({ header, actions, }: {
    header?: PageHeader;
    actions?: ReactNode;
}): import("react").JSX.Element | null;
/** 밴드 헤더(header.band) — 템플릿 맨 위 화면 너비 밴드(바탕 accent-soft · 위아래 --sec) 안에 본문과 같은 페이지 너비(Container)의 헤더 행.
 *  column은 폼 한 열(560)의 위치 — 밴드 안 헤더도 본문 열과 같은 왼쪽 선. 숨은 제목이면 밴드는 남기고(상태가 바뀌어도 밴드 영역 그대로) 상위 링크만 보인다 */
export declare function BandHead({ header, actions, width, column, }: {
    header: PageHeader;
    actions?: ReactNode;
    width: ContainerSize;
    column?: "start" | "center";
}): import("react").JSX.Element;
/** 밴드 헤더가 있으면 [밴드 + 페이지] 두 형제(밴드는 Container 밖 — 화면 너비), 없으면 페이지만 */
export declare function Banded({ band, children, }: {
    band: ReactNode;
    children: ReactNode;
}): string | number | bigint | boolean | Iterable<ReactNode> | Promise<string | number | bigint | boolean | import("react").ReactPortal | import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | import("react").JSX.Element | null | undefined;
/** 조각(<>…</>)을 풀어 그릴 것이 있는지 — 조건부 얼럿이 모두 false인 조각은 빈 슬롯 */
export declare function hasContent(node: ReactNode): boolean;
/** 헤더 아래 얼럿 슬롯 — 비면(조각 안이 모두 비어도) 그리지 않음 */
export declare function NoticeSlot({ notice }: {
    notice?: ReactNode;
}): import("react").JSX.Element | null;
/** 불러오는 중이면 본문을 스켈레톤 그룹으로 — Polaris SkeletonPage 패턴(템플릿이 불러오는 중 패턴을 정함). 헤더(header)가 없으면 제목 스켈레톤(40%)을 본문 위에 */
export declare function BodySlot({ header, titled, loading, children, }: {
    header?: PageHeader;
    /** 제목이 헤더 밖(첫 화면 밴드 hero)에 이미 있음 — 제목 스켈레톤을 그리지 않는다 */
    titled?: boolean;
    loading?: PageHeadSlots["loading"];
    children: ReactNode;
}): string | number | bigint | boolean | Iterable<ReactNode> | Promise<string | number | bigint | boolean | import("react").ReactPortal | import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | import("react").JSX.Element | null | undefined;
export {};
