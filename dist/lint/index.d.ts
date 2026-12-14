import type { ESLint, Linter } from "eslint";
/** 컴포지션 규칙 세트(플러그인 이름 kui — 규칙은 kui/no-heroui-import …) */
export declare const kuiPlugin: ESLint.Plugin;
/** 앱 설정 배열 끝에 펼쳐 넣는 컴포지션 린트 — 원본 규칙(RULES) 모두를 오류로 · 인라인 설정 주석 끔 */
export declare const kuiLint: Linter.Config[];
