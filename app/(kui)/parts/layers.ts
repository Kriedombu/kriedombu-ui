// Atomic Design 층(Brad Frost, 「Atomic Design」 2장 — https://atomicdesign.bradfrost.com/chapter-2/) — 부품 목차 · 견본 화면 대장의 줄마다 layer 하나
// 층 값은 대장 줄(app/(kui)/parts/_registry/*.ts · app/(sample)/_sample/registry.ts)에만 둔다. 이 파일은 층의 이름 · 뜻 · 순서뿐
// 스크립트(검사 · 계약 · 문서)는 scripts/lib/paths.mjs의 layers() · parts() · screens()로 읽는다(TS라 글에서 읽음 — name · en · meaning은 큰따옴표 한 줄)
// 가르는 법(docs/권고-기록.md D2):
//   원자 — 다른 부품을 품지 않거나, 품어도 도움 조각(처리 중 표시 · 도움말 풍선 · 자르기 · 상태 아이콘)뿐이고 한 가지 일만 한다. 화면 없는 동작 · 배치 도구도 여기
//   분자 — 원자 몇이 한 단위로 함께 일한다(이름 + 입력 + 도움말 · 아이콘 + 글 + 단추). 원자만 품는다
//   유기체 — 분자를 품거나 같은 분자를 되풀이하고(목록 · 격자 · 표), 화면의 독립 구역을 이룬다(머리글 · 창 · 판)
//   템플릿 — 부품을 배치에 놓아 내용의 뼈대를 보인다(견본 화면 대장의 「화면 틀」)
//   페이지 — 템플릿에 실제와 같은 내용을 넣은 한 장(견본 화면 대장의 「견본 화면」)
// 한 쪽(부품 견본 페이지)에 부품이 여럿이면 그 가운데 가장 큰 부품의 층 — 판정 단위가 쪽이라서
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
    meaning: "컴포넌트를 배치에 놓아 화면의 구조를 보이는 틀",
  },
  {
    name: "페이지",
    en: "Pages",
    meaning: "틀에 실제와 같은 내용을 넣은 샘플 화면 한 장",
  },
] as const

export type LayerName = (typeof LAYERS)[number]["name"]
