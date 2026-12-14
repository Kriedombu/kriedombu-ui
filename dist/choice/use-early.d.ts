import { type RefObject } from "react";
/** 하나짜리(체크 · 스위치) — 붙을 때 입력의 checked가 그린 값과 다르면 그 값으로. skip은 일부 켜짐 · 마감 · 비활성 */
export declare function useEarlyChecked(input: RefObject<HTMLInputElement | null>, on: boolean, set: (v: boolean) => void, skip?: boolean): void;
/** 하나 고르는 그룹(라디오) — 하이드레이션 전에 고른 보기가 그린 값과 다르면 그 값으로. 라디오는 하이드레이션 전에 끌 수 없다 */
export declare function useEarlyOne(box: RefObject<HTMLElement | null>, picked: string | null, set: (v: string) => void, isAllowed?: (v: string) => boolean): void;
/** 여럿 고르는 그룹(체크) — 하이드레이션 전에 켜고 끈 보기가 그린 값과 다르면 그 값으로. 받지 않는 보기는 그린 값 그대로 */
export declare function useEarlyMany(box: RefObject<HTMLElement | null>, picked: readonly string[], set: (v: string[]) => void, isAllowed?: (v: string) => boolean): void;
