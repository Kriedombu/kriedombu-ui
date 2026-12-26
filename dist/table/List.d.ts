import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type ListProps = DomProps & {
    /** 목록 이름 — 보이는 제목이 있으면 aria-labelledby를 대신 준다 */
    label?: string;
    /** plain = 위 선 + 항목 아래 선 · card = 테두리 + radius + 항목 사이 선 · flush = 패널 안 */
    variant?: "plain" | "card" | "flush";
    /** 차례가 뜻이 있으면 ol */
    isOrdered?: boolean;
    /** 항목이 없을 때(05 30-14) — 기본 67 line */
    empty?: ReactNode;
    children?: ReactNode;
};
export declare function List({ label, variant, isOrdered, empty, children, ...rest }: ListProps): import("react").JSX.Element;
export type ListRowProps = DomProps & {
    /** 있으면 항목 전체가 링크 */
    href?: string;
    /** 이름만 링크(공지) — 올리면 밑줄 */
    titleHref?: string;
    title: ReactNode;
    /** 이름 아래 보조 글 */
    description?: ReactNode;
    /** 오른쪽 값 — 부모 560 아래에서 다음 줄 */
    meta?: ReactNode;
    /** 오른쪽 값이 열쇠 금액이면 600 */
    isMetaStrong?: boolean;
    /** 아래 안내 한 줄 — noteTone(warning · danger)을 주면 상태 아이콘이 앞에 붙는다 */
    note?: ReactNode;
    noteTone?: "warning" | "danger";
    isUnread?: boolean;
    /** 이름 앞(「중요」) */
    badge?: ReactNode;
    /** 이름 앞 표시 — 87 BulletList와 같은 그림 · 크기(check 체크 · disc 점). 장식이라 읽지 않는다(뜻이 있으면 이름 · 설명 글로). badge와 함께 쓰면 표시가 앞 */
    marker?: "check" | "disc";
    /** href 줄 끝 화살표(Apple HIG disclosure indicator) — 줄 끝 · 세로 가운데 · 부모 560 아래에서 meta가 다음 줄로 가도 줄 끝에 남음. 장식이라 읽지 않음 · href 없으면 그리지 않음 */
    chevron?: boolean;
};
export declare function ListRow({ href, titleHref, title, description, meta, isMetaStrong, note, noteTone, isUnread, badge, marker, chevron, ...rest }: ListRowProps): import("react").JSX.Element;
