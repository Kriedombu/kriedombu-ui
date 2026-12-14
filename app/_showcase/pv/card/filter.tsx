"use client"
import { FilterBar, FilterPick, SearchField, SortMenu } from "kriedombu-ui"

export default function Preview() {
  return (
    <FilterBar
      label="문서 필터"
      sort={
        <SortMenu
          options={[
            { value: "-updated", label: "최근 수정순" },
            { value: "title", label: "제목순" },
          ]}
          defaultValue="-updated"
        />
      }
    >
      <SearchField label="문서 검색" placeholder="제목 · 작성자" />
      <FilterPick
        label="상태"
        options={[
          { value: "draft", label: "작성 중" },
          { value: "review", label: "검토 중" },
          { value: "done", label: "완료" },
        ]}
        defaultValue="review"
      />
      <FilterPick
        label="담당"
        options={[
          { value: "me", label: "나" },
          { value: "team", label: "우리 팀" },
        ]}
      />
    </FilterBar>
  )
}
