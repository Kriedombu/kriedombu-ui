export type PhotoState = "none" | "loading" | "image" | "failed";
export type PhotoLoad = {
    url: string | null;
    state: PhotoState;
    onLoad: () => void;
    onError: () => void;
};
export declare function usePhotoLoad(src: string | null | undefined): readonly [{
    readonly url: string | null;
    readonly state: PhotoState;
    readonly onLoad: () => void;
    readonly onError: () => void;
}, import("react").RefObject<HTMLImageElement | null>];
