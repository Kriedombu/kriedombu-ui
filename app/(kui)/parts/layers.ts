// Atomic Design 단계(Brad Frost, 「Atomic Design」 2장 — https://atomicdesign.bradfrost.com/chapter-2/) — 컴포넌트 목록 · 샘플 화면 레지스트리의 항목마다 layer 하나
// 단계 값은 레지스트리 항목(app/(kui)/parts/_registry/*.ts · app/(sample)/_sample/registry.ts)에만 둔다. 이 파일은 단계의 이름 · 뜻 · 순서뿐
// 스크립트(검사 · 계약 · 문서)는 scripts/lib/paths.mjs의 layers() · parts() · screens()로 읽는다(TS라 글에서 읽음 — name · en · meaning은 큰따옴표 한 줄)
// 가르는 법(docs/권고-기록.md D2):
//   원자 — 다른 컴포넌트를 품지 않거나, 품어도 도움 조각(처리 중 표시 · 툴팁 · 자르기 · 상태 아이콘)뿐이고 한 가지 일만 한다. 화면 없는 동작 · 배치 도구도 여기
//   분자 — 원자 몇이 한 단위로 함께 일한다(이름 + 입력 + 도움말 · 아이콘 + 글 + 버튼). 원자만 품는다
//   유기체 — 분자를 품거나 같은 분자를 되풀이하고(목록 · 그리드 · 표), 화면의 독립 영역을 이룬다(헤더 · 다이얼로그 · 패널)
//   템플릿 — 컴포넌트를 배치에 놓아 내용의 레이아웃을 보인다(샘플 화면 레지스트리의 「화면 템플릿」)
//   페이지 — 템플릿에 실제와 같은 내용을 넣은 한 장(샘플 화면 레지스트리의 「샘플 화면」)
// 한 페이지(컴포넌트 데모 페이지)에 컴포넌트가 여럿이면 그 가운데 가장 큰 컴포넌트의 단계 — 판정 단위가 페이지라서
export const LAYERS = [
  {
    name: "원자",
    en: "Atoms",
    meaning: "더 쪼개면 쓸모가 없어지는 가장 작은 조각 — 버튼 · 글 · 표시 하나",
  },
  {
    name: "분자",
    en: "Molecules",
    meaning: "원자 몇이 한 단위로 함께 일하는 작은 그룹 — 이름 · 입력 · 도움말",
  },
  {
    name: "유기체",
    en: "Organisms",
    meaning:
      "분자와 원자를 모아 화면의 한 섹션을 이루는 컴포넌트 — 헤더 · 표 · 다이얼로그",
  },
  {
    name: "템플릿",
    en: "Templates",
    meaning: "컴포넌트를 배치에 놓아 화면의 구조를 보이는 템플릿",
  },
  {
    name: "페이지",
    en: "Pages",
    meaning: "템플릿에 실제와 같은 내용을 넣은 샘플 화면 한 장",
  },
] as const

export type LayerName = (typeof LAYERS)[number]["name"]
