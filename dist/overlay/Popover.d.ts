import { type ReactNode } from "react";
import { type DomProps } from "../core/dom-props.ts";
export type PopoverProps = DomProps & {
    /** 패널을 여는 버튼(Button · IconButton처럼 press를 받는 요소) — 패널은 그 옆 placement 자리에 뜬다 */
    trigger: ReactNode;
    title?: ReactNode;
    children: ReactNode;
    /** 연 버튼 옆 자리(기본 bottom) — 칸은 문서 scroll-padding 밴드(머리줄 · 하단 바) 밖에 놓이고, 모자라면 반대쪽으로 뒤집힌다 */
    placement?: "top" | "bottom" | "start" | "end" | "bottom start" | "bottom end";
    isOpen?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (isOpen: boolean) => void;
    /**
     * 비모달 — 배경을 가리거나 막지 않아, 열린 채 다른 대상(도면 · 지도 위 기기 등)을 한 번에 누를 수 있다.
     * 바깥 빈 곳을 누르면 닫고 · Esc는 닫고 연 버튼으로 포커스 · 다른 대상을 누르면 그 대상에 포커스가 남는다 · 스크롤하면 닫는다.
     * 바깥 누름은 React Aria와 같은 규칙 — 맨 위 층(data-react-aria-top-layer — 알림 · 앱이 띄운 층) 안 · 가운데 · 오른쪽 버튼 누름은 세지 않고,
     * 위에 연 겹침(카드 안 Select 목록 · 메뉴 · 모달)이 있으면 그 겹침만 닫힌다.
     * 하나만 열기는 앱이 isOpen(고른 대상 하나)으로 정한다. 짧은 설명 팝오버는 끄고 쓴다(기본 false)
     */
    isNonModal?: boolean;
};
/** popover 패널 — 짧은 설명 · 도면 · 지도 위 대상 하나의 제어 카드(isNonModal)(명세 62). 제목이 없으면 aria-label을 준다 */
export declare function Popover({ trigger, title, children, placement, isOpen, defaultOpen, onOpenChange, isNonModal, ...rest }: PopoverProps): import("react").JSX.Element;
