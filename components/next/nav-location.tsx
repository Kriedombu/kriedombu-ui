"use client"

// 80 · 81의 지금 위치를 Next 이동에 잇는다(05 「이동 · 글」 80 — NavLocation을 주지 않으면 popstate만 따라가 Next 이동을 놓친다)
// 셸(레이아웃)은 화면을 옮겨도 다시 그려지지 않으므로 지금 주소를 usePathname · useSearchParams로 받아 전달한다. 셸을 이것으로 감싼다
// 질의(useSearchParams)는 제 Suspense 경계 안의 사용하는 앱(SearchSync)에서만 읽는다(D10 ⑥ 고침 2 — Next 「Push the hook read down to the leaf」):
// 미리 그리는 정적 경로에서 useSearchParams는 가장 가까운 Suspense 경계까지를 브라우저 그림으로 넘기고, 경계가 없으면 next build가 실패한다
// (missing-suspense-with-csr-bailout). 셸 전체를 경계로 감싸면 셸 · 화면이 미리 그린 HTML에서 빠지므로 읽는 사용하는 앱만 감싼다 —
// 앱은 경계를 몰라도 된다(원칙 1). 서버 첫 렌더의 질의는 빈 값이고, 하이드레이션 후 사용하는 앱이 전달한다(질의 붙은 메뉴 링크의 지금 표시는 하이드레이션 후)
import { Suspense, useEffect, useMemo, useState, type ReactNode } from "react"
import { usePathname, useSearchParams } from "next/navigation"

import { NavLocation } from "../nav/current.ts"

/** 질의를 읽어 올려 보내는 사용하는 앱 — 그리는 것은 없다 */
function SearchSync({ onSearch }: { onSearch: (search: string) => void }) {
  const search = useSearchParams().toString()
  useEffect(() => onSearch(search ? `?${search}` : ""), [search, onSearch])
  return null
}

/**
 * 셸(레이아웃)을 감싸 지금 위치를 Next 이동에 잇는다(usePathname · useSearchParams) — 셸 템플릿의 지금 메뉴 표시가 화면 이동을 따라간다.
 * 질의는 제 Suspense 경계 안에서 읽으므로 정적으로 미리 그리는 경로에서도 앱이 경계를 두지 않는다(next build가 그대로 통과)
 */
export function NextNavLocation({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const [search, setSearch] = useState("")
  const value = useMemo(() => ({ pathname, search }), [pathname, search])
  return (
    <NavLocation value={value}>
      <Suspense fallback={null}>
        <SearchSync onSearch={setSearch} />
      </Suspense>
      {children}
    </NavLocation>
  )
}
