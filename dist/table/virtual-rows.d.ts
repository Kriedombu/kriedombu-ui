import { type ReactElement, type ReactNode } from "react";
type Rect = {
    x: number;
    y: number;
    width: number;
    height: number;
};
type Key = string | number;
/** 앞뒤 여유 행 수 기본 — AG Grid rowBuffer 기본값(10) */
export declare const OVERSCAN = 10;
/** 창 하나(표 본문 · 목록) — 행 높이 · 보이는 칸 · 그릴 구간. 바깥 저장소(useSyncExternalStore)로 그린다 */
export declare class RowWindow {
    overscan: number;
    /** 모든 행을 그린다 — 서버 · 하이드레이션(자바스크립트 없이도 다 보이고 하이드레이션이 맞는다) · 인쇄. 그리는 쪽(DataTableView)이 그림마다 정한다.
     *  이 값이 바뀌는 그림은 tbody를 떼어 놓고 행을 넣고 뺀다(Detach) */
    whole: boolean;
    /** 그림마다 정한다 — 훅이 돌려준 값의 속성에 바로 대입하지 않는다(react-hooks/immutability) */
    setMode(whole: boolean, overscan: number): void;
    /** 그릴 행 키(전체 순서) */
    private keys;
    private at;
    private heights;
    private measured;
    private tops;
    private dirty;
    private token;
    /** 보이는 칸(요소 위 기준 px) */
    private vis;
    private start;
    private end;
    /** 늘 그리는 행 — DOM 포커스가 마지막으로 있던 행 · Tab으로 넘어갈 다음 행 */
    focusKey: string | null;
    pinKey: string | null;
    el: HTMLElement | null;
    private version;
    private subs;
    private off;
    private frame;
    /** 스크롤 조상(가까운 것부터) */
    private scrollers;
    /** 창을 옮기기 직전의 스크롤 위치 — 옮긴 그림 뒤 되돌린다(restore) */
    private hold;
    /** 마지막으로 포커스가 있던 요소 — 본문을 통째로 바꾼 뒤 같은 행의 같은 요소로 되돌린다(refocus) */
    private lastFocus;
    subscribe: (f: () => void) => () => boolean;
    snapshot: () => number;
    private emit;
    /** 그릴 때마다 — 키 순서가 바뀌면(정렬 · 거름) 위치를 다시 */
    setKeys(keys: readonly string[]): void;
    indexOf(key: string): number | undefined;
    get size(): number;
    /** 측정 전 추정 높이 — 잰 행이 있으면 그 평균, 없으면 밀도 토큰(--kui-row-h) */
    private estimate;
    private layout;
    top(i: number): number;
    height(i: number): number;
    total(): number;
    /** y(요소 위 기준)를 덮는 행 — 이분 탐색 */
    private indexAt;
    private computeRange;
    /** 그릴 행 번호(오름차순) — 구간 + 늘 그리는 행. whole이면 모두 · 하이드레이션 전이면 맨 앞 구간(붙은 뒤 재서 옮김) */
    indices(): number[];
    /** 보이는 칸 다시 재기 — 구간이 바뀌면 다시 그림 */
    private readVisible;
    visibleRect(): Rect;
    /** 스크롤 · 크기 바뀜 — 다음 그림에서 한 번 */
    private schedule;
    refresh(): void;
    /** 창을 옮긴다 — 보이는 첫 행의 자리를 쥐고 다시 그린다(keep · restore) */
    private move;
    /** 보이는 첫 행과 그 화면 위치를 쥔다 — 다음 그림 뒤(restore) 그 행이 같은 자리에 오게 한다(행 기준 스크롤 고정 — 브라우저의 overflow-anchor와 같은 뜻).
     *  측정으로 위 자리 행 높이가 바뀌어도 보던 행이 그대로 있다. 웹킷은 옛 행 · 자리 행을 지우는 그림 중에 칸 스크롤을 줄어든 높이로
     *  잘라 맨 위로 되돌렸다(측정 — 칸 스크롤 3000 → 0 · 크로미움은 그대로) — 이것도 같은 방법으로 되돌린다. 행이 없으면 스크롤 위치 숫자로 */
    keep(): void;
    /** 창을 옮긴 그림 뒤(useLayoutEffect) — 쥔 행을 같은 자리로 */
    restore(): void;
    /** 가장 가까운 세로 스크롤 조상(넘치는 것) — 없으면 문서 */
    private scroller;
    private scrollBy;
    /** 그린 행의 높이를 잰다 — 줄바꿈으로 행마다 다르다 */
    measure(): void;
    /** 요소(tbody · ul)에 붙인다 — 스크롤 조상 · 창 크기 · 요소 크기를 본다 */
    attach(el: HTMLElement | null | undefined): void;
    detach(): void;
    /** 행 수를 달까(불러오는 중 스켈레톤이면 아니다) */
    private counted;
    setCounted(v: boolean): void;
    /** ③ 행 수 · 행 번호 — 머리 1 · 본문 i + 2. 그린 뒤 매번(창이 바뀌면 행 요소가 바뀐다) · 붙인 그 자리에서도(하이드레이션 그림은 하이드레이션 전이라 다음 그림을 기다리지 않는다) */
    stamp(): void;
    /** 표의 바깥 요소 — tbody를 떼어 놓을 때 찾는다(하이드레이션 전 · 하이드레이션 그림에도) */
    private host;
    setHost(el: HTMLElement | null): void;
    /** 떼어 놓을 tbody */
    body(): HTMLElement | null;
    /** tbody를 떼었다 붙임 — 그 안 포커스는 떼는 순간 문서 몸으로 간다 */
    private detached;
    markDetached(): void;
    /** tbody를 떼었다 붙인 뒤 — 떼는 순간 잃은 포커스를 같은 요소(없어졌으면 같은 행의 같은 자리)로. 그사이 다른 곳으로 간 포커스는 둔다 */
    refocus(): void;
    /** Tab이 그린 끝 행을 넘어갈 때 — 다음 행을 미리 그린다(목록) */
    pin(key: string | null): void;
    keyAt(i: number): string;
    /** 키보드로 포커스를 옮긴 때(화살표 · Home/End · Page) — 그 뒤 잠깐은 그림마다 포커스 행이 다 보이게(ensure).
     *  창을 옮기고 높이를 재는 그림이 react-aria의 스크롤 뒤에 이어져 행이 칸 끝에 걸칠 수 있다. 휠 · 누름이 오면 그친다 */
    private navAt;
    markNav(): void;
    navigating(): boolean;
    private stopNav;
    /** 행이 다 보이게 — 가장 가까운 세로 스크롤 조상(없으면 문서)을 모자란 만큼만 굴린다(block nearest).
     *  react-aria도 포커스 행으로 스크롤하지만(useSelectableCollection) 웹킷에서 tr의 scrollIntoView가 칸 끝에 행을 몇 px 남겼다(측정) — 그 뒤에 한 번 더 */
    ensure(key: string | null): void;
    /** 키(행 · 셀) → 행 키 — 표 본문이 그릴 때 컬렉션으로 채운다(follow) */
    rowOf: (key: Key) => string | null;
    /** 표 본문이 그릴 때마다 — 키 → 행 키를 컬렉션으로 · react-aria가 아는 포커스 행을 늘 그리는 행으로 */
    follow(rowOf: (key: Key) => string | null, focusedKey: Key | null | undefined): void;
    /** 행 노드마다 그린 요소 — 같은 노드면 같은 요소(창이 옮겨도 다시 그리지 않음) */
    private drawn;
    rowElement(node: object, draw: () => ReactElement): ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
}
/** 표 · 목록이 함께 쓰는 — 바깥 저장소 구독 */
export declare const useRowWindow: (w: RowWindow) => number;
/** 자리 행 사이를 채운 목록 — 행 번호 i마다 draw(i), 빈 구간은 spacer(높이) */
export declare function windowed(w: RowWindow, draw: (i: number) => ReactNode, spacer: (key: string, height: number) => ReactNode): ReactNode[];
/** 표의 창 렌더러 — 표마다 하나(layoutDelegate가 그 표의 창을 본다) */
export declare function VirtualRows({ win, counted, children, }: {
    win: RowWindow;
    counted: boolean;
    children: ReactNode;
}): import("react").JSX.Element;
export {};
