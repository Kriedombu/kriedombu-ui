/** 보기 설정 한 선택지 — 고르면 이 주소로 바뀐다(기록을 더하지 않음 · 스크롤 그대로) */
export type SiteFrameSettingOption = {
    label: string;
    /** 이 선택지를 고른 주소 */
    href: string;
    /** 지금 고른 것(aria-current) */
    isCurrent?: boolean;
    /** 색 점 — CSS 색 값(테마 고르기). 장식이라 읽지 않는다 */
    swatch?: string;
};
/** 보기 설정 한 묶음(테마 · 밀도 …) — 이름 · 무엇을 바꾸는지 · 선택지 · 값 설명 */
export type SiteFrameSettingGroup = {
    label: string;
    /** 이 묶음이 바꾸는 것 · 바꾸지 않는 것 한 줄 */
    description?: string;
    options: readonly SiteFrameSettingOption[];
    /** 선택지 아래 값 설명(「촘촘 높이 32 · 글 14 …」) */
    detail?: string;
};
/** 헤더 보기 설정 — 아이콘 버튼 이름 · 패널 제목(label) · 닿는 범위(description) · 묶음 · 기본값으로 · 맨 아래 덧말 */
export type SiteFrameSettings = {
    label: string;
    /** 설정이 닿는 범위 한 줄(「문서 안 미리보기 상자에만 닿습니다」) */
    description?: string;
    groups: readonly SiteFrameSettingGroup[];
    /** 모든 묶음을 기본값으로 — 그 주소로 바뀐다 */
    reset?: {
        label: string;
        href: string;
    };
    /** 맨 아래 덧말(「라이트 · 다크는 헤더의 모드 버튼입니다」) */
    note?: string;
};
/** 설정 묶음 본문 — 팝오버 안과 드로어 안이 같다 */
export declare function SiteSettingsBody({ settings, }: {
    settings: SiteFrameSettings;
}): import("react").JSX.Element;
/** 헤더의 설정 버튼 + 팝오버 */
export declare function SiteSettingsButton({ settings, }: {
    settings: SiteFrameSettings;
}): import("react").JSX.Element;
