// kriedombu-ui/app — 앱 공용 진입점(결정 104 ②). 화면 · 컴포넌트가 아닌 앱 쪽 일을 디자인 시스템 공개 진입점(kriedombu-ui)에서 갈라 둔다:
//   101 목록 쿼리와 주소(순수 함수 · 검색 글 · 즉시 거르기 · 목록으로 돌아가기) · 104 한 시도 한 키 · 105 하이드레이션 전 막기 · 저장 폼 흐름
// 기능은 그대로 — 구현은 behavior/에 있고 컴포넌트가 안에서 쓰는 것도 같은 파일이다. Next에 기대는 것(101 useListQuery · 103)은 kriedombu-ui/app/next
// 100 · 102 · 106 · 107 · 108 · 114(화면 · 접근성 동작)는 kriedombu-ui에 남는다
export { fieldsOf, focusFirstError } from "../behavior/forms.ts"
export { FROM_PARAM, listBack, withFrom } from "../behavior/list-back.ts"
export {
  LIST_ALL,
  RESET_ON_CHANGE,
  hrefWith,
  keepFor,
  one,
  pageCountOf,
  pageOf,
  type HrefOptions,
  type QueryChanges,
  type QueryRecord,
} from "../behavior/list-query.ts"
export { useAttemptKey } from "../behavior/use-attempt-key.ts"
export {
  useInstantSearch,
  useSearchField,
} from "../behavior/use-instant-search.ts"
export { useReady } from "../behavior/use-ready.ts"
export {
  useSave,
  type SaveErrors,
  type SaveNotice,
  type SaveProblem,
  type SaveResult,
} from "../behavior/use-save.ts"
export {
  SEARCH_DEBOUNCE_MS,
  useSearchText,
} from "../behavior/use-search-text.ts"
