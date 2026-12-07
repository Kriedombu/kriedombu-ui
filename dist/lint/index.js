import { RULES } from "./rules.js";
/** 조립 규칙 묶음(플러그인 이름 kui — 규칙은 kui/no-heroui-import …) */
export const kuiPlugin = {
    meta: { name: "kriedombu-ui" },
    rules: { ...RULES },
};
/** 앱 설정 배열 끝에 펼쳐 넣는 조립 린트 — 규칙 열여섯을 오류로 · 인라인 설정 주석 끔 */
export const kuiLint = [
    {
        name: "kriedombu-ui/assembly",
        files: ["**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}"],
        plugins: { kui: kuiPlugin },
        linterOptions: { noInlineConfig: true },
        rules: Object.fromEntries(Object.keys(RULES).map((r) => [`kui/${r}`, "error"])),
    },
];
