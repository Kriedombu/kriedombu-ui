import { type Dispatch, type SetStateAction } from "react";
/** useState와 같은 형태 — 그리는 중에도 바꾸는 상태에 쓴다(미리 계산해 건너뛰는 길이 없음) */
export declare function useRenderState<S>(initial: S | (() => S)): [S, Dispatch<SetStateAction<S>>];
