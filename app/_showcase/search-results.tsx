"use client"

// 검색 결과 — 색인은 서버가 빌드 때 만들어 넘기고, 맞추기는 브라우저에서 한다(주소 ?q= · 정적 페이지).
// 점수: 이름이 같음 100 · 앞이 같음 80 · 들어 있음 60 · 별칭 50 · 설명 20(대소문자 무시)
import { Fragment, useState } from "react"
import { useSearchParams } from "next/navigation"

import { AppLink, EmptyState, PageHead, Stack, TextLink } from "kriedombu-ui"

import type { SearchEntry, SearchKind } from "./search-index"

type Hit = SearchEntry & { score: number; by?: string }

function match(e: SearchEntry, q: string): Hit | null {
  const names = [e.title, e.sub ?? ""].map((n) => n.toLowerCase())
  let score = 0
  let by: string | undefined
  if (names.some((n) => n === q)) score = 100
  else if (names.some((n) => n.startsWith(q))) score = 80
  else if (names.some((n) => n.includes(q))) score = 60
  else {
    by = e.alias.find((a) => a.toLowerCase().includes(q))
    if (by) score = 50
    else if (e.desc?.toLowerCase().includes(q)) score = 20
  }
  return score ? { ...e, score, by } : null
}

/** 맞은 부분을 굵게 표시 */
function Marked({ text, q }: { text: string; q: string }) {
  const at = text.toLowerCase().indexOf(q)
  if (at < 0) return text
  return (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, at + q.length)}</mark>
      {text.slice(at + q.length)}
    </>
  )
}

export function SearchResults({ index }: { index: readonly SearchEntry[] }) {
  const raw = (useSearchParams().get("q") ?? "").trim()
  const q = raw.toLowerCase()
  const [kind, setKind] = useState<SearchKind | "모두">("모두")
  const hits = q
    ? index
        .map((e) => match(e, q))
        .filter((h): h is Hit => h !== null)
        .sort((a, b) => b.score - a.score)
    : []
  const kinds = [...new Set(hits.map((h) => h.kind))]
  const now = kind !== "모두" && !kinds.includes(kind) ? "모두" : kind
  const shown = now === "모두" ? hits : hits.filter((h) => h.kind === now)
  return (
    <Stack gap="card">
      <PageHead
        title="검색 결과"
        size="display"
        description={
          raw
            ? `「${raw}」 — ${hits.length}건`
            : "헤더의 문서 검색에 낱말을 넣으면 컴포넌트 · 템플릿 · 문서의 절에서 찾습니다."
        }
      />
      {raw && hits.length === 0 && (
        <EmptyState
          title={`「${raw}」와 맞는 문서가 없습니다`}
          description="다른 낱말로 찾거나 컴포넌트 목록을 보십시오."
          level={2}
        >
          <TextLink href="/components">컴포넌트 목록</TextLink>
        </EmptyState>
      )}
      {hits.length > 0 && (
        <>
          <div className="sc-chips" role="group" aria-label="종류">
            {(["모두", ...kinds] as const).map((k) => (
              <button
                key={k}
                type="button"
                className="sc-chip"
                aria-pressed={now === k}
                onClick={() => setKind(k)}
              >
                {k}
                <span>
                  {k === "모두"
                    ? hits.length
                    : hits.filter((h) => h.kind === k).length}
                </span>
              </button>
            ))}
          </div>
          <ul className="sc-hits" aria-label={`검색 결과 ${shown.length}건`}>
            {shown.map((h) => (
              <li key={h.href}>
                <AppLink href={h.href} className="sc-hit">
                  <span className="sc-hit-path">{h.path}</span>
                  <span className="sc-hit-title">
                    <Marked text={h.title} q={q} />
                    {h.sub && (
                      <Fragment>
                        {" "}
                        <small>
                          <Marked text={h.sub} q={q} />
                        </small>
                      </Fragment>
                    )}
                  </span>
                  {h.desc && (
                    <span className="sc-hit-desc">
                      <Marked text={h.desc} q={q} />
                    </span>
                  )}
                  {h.by && (
                    <span className="sc-hit-by">{`별칭 일치 · ${h.by}`}</span>
                  )}
                </AppLink>
              </li>
            ))}
          </ul>
        </>
      )}
    </Stack>
  )
}
