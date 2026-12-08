/** page.evaluate가 있는 것(Playwright Page · Frame — playwright를 부르지 않고 꼴만). 메서드 꼴이라 매개변수를 양쪽으로 맞춰 본다 —
 *  화살표 꼴(evaluate: (fn …) => …)로 쓰면 Playwright Page를 넘길 때 형 오류(2026-12-03 tsc로 잼) */
export type EvaluatePage = {
    evaluate<R, A>(fn: (arg: A) => R | Promise<R>, arg: A): Promise<R>;
};
export type RenderCheckOptions = {
    /** 쪽(또는 열린 대화 창 하나)마다 주 동작 상한 — 기본 2(NVIDIA no-excessive-primary-actions) */
    maxPrimary?: number;
    /** 일부러 겹치는 표면 짝 「바깥 › 안쪽」(자리 이름 · 손 카드는 「손(div)」) */
    allowNested?: readonly string[];
    /** 글꼴 이름 꼴(대소문자 무시) — 기본 "pretendard". false면 글꼴은 재지 않는다 */
    font?: string | false;
};
export type RenderReport = {
    /** 고칠 것(빈 배열이면 통과) */
    violations: string[];
    /** 잰 표면 수(kui 표면 · 손 카드) */
    surfaces: number;
    /** 겹친 표면 「바깥 › 안쪽」 */
    nested: string[];
    /** 주 동작 수 — 쪽 · 열린 대화 창마다 */
    primary: {
        where: string;
        count: number;
    }[];
    /** 표면의 모서리 값(px) → 예 하나 */
    radii: Record<string, string>;
    /** 불러온 글꼴 이름 · body 글꼴 첫 이름 */
    font: {
        loaded: string[];
        body: string;
    } | null;
    /** 자리 규칙을 어긴 곳 「부품 — 까닭」 */
    placement: string[];
    /** 보이는 상위 이동 — 현재 위치(breadcrumb) 수 · 머리 상위 링크(page-parent) 수 */
    upward: {
        breadcrumb: number;
        parent: number;
    };
    /** 보이는 세로 상품 카드의 그림 틀 비율 → 카드 수 */
    photoRatios: Record<string, number>;
    /** 보이는데 크기가 0인 그림 틀 「자리 이름 폭×높이」 */
    zeroPhotos: string[];
    /** 보이는데 내용 폭(size 봉쇄면 높이도)이 0인 크기 봉쇄 칸 「자리 이름 — 내용 폭 n」(빈틈 F15) */
    zeroBoxes: string[];
    /** 잘린 글 「“글 앞머리” 요소 — 잘린 쪽」 */
    clippedText: string[];
};
/** 그린 쪽을 잰다 — violations가 비면 통과 */
export declare function checkRender(page: EvaluatePage, options?: RenderCheckOptions): Promise<RenderReport>;
