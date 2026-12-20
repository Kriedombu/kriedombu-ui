/** 직접 만든 형태의 종류 — 측정기 PART_CATEGORIES(이름 패턴)와 린트 직접 만든 서피스 안내가 같은 종류를 쓴다. 진행 바: 직접 만든 진행 바(린트 no-hand-meter) */
export type HandKind = "카드" | "서피스" | "칩" | "통계 타일" | "안내" | "진행 바";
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
/** 겹침 허용 짝 — kui가 일부러 겹쳐 그리는 서피스 짝 [바깥, 안쪽](계약 컴포넌트 이름). 이 목록 하나를 렌더 검사(checkRender — data-slot 형식
 *  「바깥 › 안쪽」로 바꿔 읽음 · assembly.ts NESTING_ALLOWED) · 컴포지션 측정 스크립트(중첩 서피스 — 이 짝은 count에서 빼고 allowed로 셈) ·
 *  컴포넌트 매니페스트(안쪽 컴포넌트의 allowedIn에 바깥)가 읽는다(측정기 정의 글이 「Panel 안 EmptyState는 허용 짝」이라 하고
 *  렌더 검사는 위반으로 셌음). 서피스 컴포넌트의 allowedIn에 서피스 컴포넌트를 적지 않는다(겹침 허용은 여기만 — assembly.ts가 막음).
 *  서피스끼리는 0 — 근거: 권고 「렌더 검사 — 평평하게 그린 겹침도 서피스 안 서피스 경고」(지시 「중첩 경고는 그대로」) · 보고서 3단계 「서피스 컴포넌트 안의 서피스 컴포넌트 0개」 ·
 *  docs/checks.md 렌더 검사 「서피스 안 서피스 0」 · 데모 앱(예제 페이지 · 샘플 화면 14)이 쓰는 짝 0. 패널 안 빈 화면은 짝이 아니라 EmptyState variant="line"(notSurface).
 *  평평하게 그리는 넷(패널 · 얼럿 · 빈 화면 · 오류 덩어리가 상자 서피스 안)을 짝으로 올릴지는 사람 판정. 창 · 드로어(바깥으로만 세는 서피스)는 얼럿 · 오류 요약만 짝 */
export declare const NESTING_ALLOWED_PAIRS: readonly (readonly [
    outer: string,
    inner: string
])[];
/** 그룹 — 매니페스트 · 렌더 검사가 원소로 편다 */
export declare const GROUPS: Readonly<Record<string, string>>;
export declare const ASSEMBLY_FIELDS: Readonly<Record<string, AssemblyField>>;
