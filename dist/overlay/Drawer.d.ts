import { type SheetProps } from "./sheet.tsx";
export type DrawerProps = SheetProps & {
    /** 메뉴는 왼쪽, 필터는 오른쪽, 헤더 검색은 위 */
    placement?: "left" | "right" | "top";
    /** menu 288(좁으면 85%) · panel 320(384까지, 화면 85%) · wide 640(표 · 긴 상세 — 화면 85%). top은 너비 100%라 쓰지 않음 */
    size?: "menu" | "panel" | "wide";
};
export declare function Drawer({ placement, size, ...props }: DrawerProps): import("react").JSX.Element;
