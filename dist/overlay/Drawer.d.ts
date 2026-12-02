import { type SheetProps } from "./sheet.tsx";
export type DrawerProps = SheetProps & {
    /** 메뉴는 왼쪽, 필터는 오른쪽 */
    placement?: "left" | "right";
    /** menu 288(좁으면 85%) · panel 320(384까지, 화면 85%) */
    size?: "menu" | "panel";
};
export declare function Drawer({ placement, size, ...props }: DrawerProps): import("react").JSX.Element;
