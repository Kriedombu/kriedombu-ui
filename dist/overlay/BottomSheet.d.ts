import { type SheetProps } from "./sheet.tsx";
export type BottomSheetProps = SheetProps & {
    /** 손잡이 그림 */
    hasHandle?: boolean;
};
export declare function BottomSheet({ hasHandle, ...props }: BottomSheetProps): import("react").JSX.Element;
