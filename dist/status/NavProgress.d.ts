import { type DomProps } from "../core/dom-props.ts";
export type NavProgressProps = DomProps & {
    /** 경로 + 질의 — 바뀌면 옮겨진 것 */
    currentKey: string;
};
/** @root 앱 루트에 한 번 — currentKey(지금 주소)를 받으므로 클라이언트 컴포넌트에서. 없으면 useNavBusy가 아무것도 보이지 않는다(docs/getting-started.md 섹션 5 · check:usage ⑪) */
export declare function NavProgress({ currentKey, ...rest }: NavProgressProps): import("react").JSX.Element;
