import { type Dispatch, type SetStateAction } from "react";
/** useState와 같은 꼴 — 그리는 중에도 바꾸는 상태에 쓴다(미리 셈해 건너뛰는 길이 없음) */
export declare function useRenderState<S>(initial: S | (() => S)): [S, Dispatch<SetStateAction<S>>];
