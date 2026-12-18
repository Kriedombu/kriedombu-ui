import { type AnchorHTMLAttributes, type ElementType, type ReactNode, type Ref } from "react";
export type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
    ref?: Ref<HTMLAnchorElement>;
    /** <a>의 title — 포인터를 올리면 브라우저가 띄우는 보조 글. 링크의 이름은 안쪽 글이 정한다(이 값으로 대신하지 않는다) */
    title?: AnchorHTMLAttributes<HTMLAnchorElement>["title"];
    /** <a>로 그대로 넘긴다 — HTML 속성 형에서 물려받았고 링크에는 바뀌는 값이 없어 쓸 일이 없다 */
    onChange?: AnchorHTMLAttributes<HTMLAnchorElement>["onChange"];
    /** 앱 링크의 이동 뒤 위치(Next의 scroll) — 기본 링크에는 전달하지 않는다 */
    scroll?: boolean;
    prefetch?: boolean;
    /** 기록을 더하지 않고 바꾼다 — 기본 링크에는 전달하지 않는다 */
    replace?: boolean;
};
export declare function AriaRouter({ navigate, link, locale, timeZone, children, }: {
    /** 앱의 클라이언트 이동 — 이탈 확인을 거쳐 불린다 */
    navigate: (href: string) => void;
    /** 안쪽 글 링크를 그릴 앱의 링크 컴포넌트(Next의 Link) */
    link?: ElementType | null;
    locale?: string;
    timeZone?: string;
    children: ReactNode;
}): import("react").JSX.Element;
export declare const useTimeZone: () => string;
/** 안쪽 주소는 앱의 링크 컴포넌트, 바깥 · 새 탭 · 내려받기는 <a> */
export declare function AppLink({ scroll, prefetch, replace, ...props }: LinkProps): import("react").JSX.Element;
