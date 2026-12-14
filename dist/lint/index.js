import { RULES } from "./rules.js";
/** 컴포지션 규칙 세트(플러그인 이름 kui — 규칙은 kui/no-heroui-import …) */
export const kuiPlugin = {
    meta: { name: "kriedombu-ui" },
    rules: { ...RULES },
};
/** 앱 설정 배열 끝에 펼쳐 넣는 컴포지션 린트 — 원본 규칙(RULES) 모두를 오류로 · 인라인 설정 주석 끔 */
export const kuiLint = [
    {
        name: "kriedombu-ui/assembly",
        files: ["**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}"],
        plugins: { kui: kuiPlugin },
        linterOptions: { noInlineConfig: true },
        rules: Object.fromEntries(Object.keys(RULES).map((r) => [`kui/${r}`, "error"])),
    },
];
