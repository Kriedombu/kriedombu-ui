/** page.evaluate가 있는 것(Playwright Page · Frame — playwright를 import하지 않고 형태만). 메서드 형식이라 매개변수를 양쪽으로 맞춰 본다 —
 *  화살표 형식(evaluate: (fn …) => …)로 쓰면 Playwright Page를 넘길 때 형 오류(2026-12-03 tsc로 잼) */
export type EvaluatePage = {
    evaluate<R, A>(fn: (arg: A) => R | Promise<R>, arg: A): Promise<R>;
};
export type RenderCheckOptions = {
    /** 페이지(또는 열린 다이얼로그 하나)마다 주요 액션 상한 — 기본 2(NVIDIA no-excessive-primary-actions) */
    maxPrimary?: number;
    /** 일부러 겹치는 서피스 짝 「바깥 › 안쪽」(슬롯 이름 · 직접 만든 카드는 「손(div)」) */
    allowNested?: readonly string[];
    /** 글꼴 이름 패턴(대소문자 무시) — 기본 "pretendard". false면 글꼴은 검사하지 않는다 */
    font?: string | false;
};
export type RenderReport = {
    /** 고칠 것(빈 배열이면 통과) */
    violations: string[];
    /** 측정한 서피스 수(kui 서피스 · 직접 만든 카드) */
    surfaces: number;
    /** 겹친 서피스 「바깥 › 안쪽」 */
    nested: string[];
    /** 주요 액션 수 — 페이지 · 열린 다이얼로그마다 */
    primary: {
        where: string;
        count: number;
    }[];
    /** 서피스의 radius 값(px) → 예 하나 */
    radii: Record<string, string>;
    /** 로드된 글꼴 이름 · body 글꼴 첫 이름 */
    font: {
        loaded: string[];
        body: string;
    } | null;
    /** 위치 규칙을 어긴 곳 「컴포넌트 — 이유」 */
    placement: string[];
    /** 보이는 상위 이동 — 현재 위치(breadcrumb) 수 · 헤더 상위 링크(page-parent) 수 */
    upward: {
        breadcrumb: number;
        parent: number;
    };
    /** 보이는 세로 상품 카드의 이미지 영역 비율 → 카드 수 */
    photoRatios: Record<string, number>;
    /** 보이는데 크기가 0인 이미지 영역 「슬롯 이름 너비×높이」 */
    zeroPhotos: string[];
    /** 보이는데 내용 너비(size 봉쇄면 높이도)가 0인 크기 컨테인먼트 컨테이너 「슬롯 이름 — 내용 너비 n」 */
    zeroBoxes: string[];
    /** 잘린 글 「“글 앞머리” 요소 — 잘린 쪽」 */
    clippedText: string[];
};
/** 그린 페이지를 검사한다 — violations가 비면 통과 */
export declare function checkRender(page: EvaluatePage, options?: RenderCheckOptions): Promise<RenderReport>;
