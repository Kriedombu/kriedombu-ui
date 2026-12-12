/** 손으로 만든 꼴의 갈래 — 측정기 PART_CATEGORIES(이름 꼴)와 린트 손 표면 안내가 같은 갈래를 쓴다. 막대: 손 진행 막대(린트 no-hand-meter · 빈틈 F13) */
export type HandKind = "카드" | "표면" | "칩" | "통계 칸" | "안내" | "막대";
export type AssemblyField = {
    replaces?: {
        heroui?: readonly string[];
        hand?: readonly HandKind[];
        skeleton?: readonly string[];
    };
    allowedIn?: readonly string[];
    mustNotContain?: readonly string[];
    notSurface?: true | Readonly<Record<string, string>>;
    plain?: true;
    template?: "frame" | "page";
    slot?: string;
};
/** 겹침 허용 짝 — kui가 일부러 겹쳐 그리는 표면 짝 [바깥, 안쪽](계약 부품 이름). 이 목록 하나를 렌더 검사(checkRender — data-slot 꼴
 *  「바깥 › 안쪽」로 바꿔 읽음 · assembly.ts NESTING_ALLOWED) · 조립 측정기(중첩 표면 — 이 짝은 count에서 빼고 allowed로 셈) ·
 *  부품 매니페스트(안쪽 부품의 allowedIn에 바깥)가 읽는다(D10 ⑥ 고침 4 — 측정기 정의 글이 「Panel 안 EmptyState는 허용 짝」이라 하고
 *  렌더 검사는 위반으로 셌음). 표면 부품의 allowedIn에 표면 부품을 적지 않는다(겹침 허용은 여기만 — assembly.ts가 막음).
 *  지금 0 — 근거: D10 ③ 권고 「렌더 검사 — 평평하게 그린 겹침도 표면 안 표면 경고」(지시 「중첩 경고는 그대로」) · 보고서 3단계 「표면 부품 안의 표면 부품 0개」 ·
 *  docs/checks.md 렌더 검사 「표면 안 표면 0」 · 견본 앱(황금 페이지 · 샘플 화면 14)이 쓰는 짝 0. 판 안 빈 화면은 짝이 아니라 EmptyState variant="line"(notSurface).
 *  D10 ③이 평평하게 그리는 넷(판 · 알림 · 빈 화면 · 오류 덩어리가 상자 표면 안)을 짝으로 올릴지는 사람 판정(권고 기록 D10 ⑥) */
export declare const NESTING_ALLOWED_PAIRS: readonly (readonly [
    outer: string,
    inner: string
])[];
/** 무리 — 매니페스트 · 렌더 검사가 원소로 편다 */
export declare const GROUPS: Readonly<Record<string, string>>;
export declare const ASSEMBLY_FIELDS: Readonly<Record<string, AssemblyField>>;
