"use client"

import { useRouter } from "next/navigation"

import { SearchField } from "kriedombu-ui"

import { partsHref } from "./path"

/**
 * 컴포넌트 검색(결정 206) — 제출(Enter · 버튼)할 때만 주소 `q`를 바꾼다(router.push — 기록 한 칸). 다른 조건(layer · group)은 그대로.
 * 문서 이동(폼 GET 기본 제출)을 쓰지 않는 이유: 문서를 떠날 때 목록 링크의 프리페치가 끊기고, WebKit은 끊긴 같은 출처 요청을
 * 「access control checks」 오류로 올린다(실측 — 로드 뒤 · 화면 이동 중에는 0). 스크립트 전에는 같은 폼이 GET으로 제출된다(keep이 조건을 실음)
 */
export function PartsSearch({
  state,
}: {
  state: { layer?: string; group?: string; q?: string }
}) {
  const router = useRouter()
  return (
    <SearchField
      label="컴포넌트 검색"
      value={state.q ?? ""}
      isInstant={false}
      keep={{ layer: state.layer, group: state.group }}
      placeholder="이름 · 한글 제목 · slug · 번호"
      onSearch={(q) =>
        router.push(partsHref({ ...state, q: q.trim() || undefined }))
      }
    />
  )
}
