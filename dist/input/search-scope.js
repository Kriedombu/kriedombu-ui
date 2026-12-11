"use client";
import { jsx as _jsx } from "react/jsx-runtime";
// 검색 구역 안 — 바깥(FilterBar · ListPanel의 도구 줄)이 role=search + 이름을 맡으면 안쪽 SearchField는 구역을 또 만들지 않는다.
// 겹치면 「검색 랜드마크 안 검색 랜드마크」 · 같은 이름 둘로 들린다(결정 174 D3 · APG Search landmark 「쪽에 검색이 여럿이면 이름으로 가른다」)
import { createContext, useContext } from "react";
const InSearch = createContext(false);
/** 서버 컴포넌트(FilterBar)도 감쌀 수 있게 이 파일만 클라이언트 */
export function SearchScope({ children }) {
    return _jsx(InSearch.Provider, { value: true, children: children });
}
export const useInSearch = () => useContext(InSearch);
