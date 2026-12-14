"use client"

import { createContext, useContext, useMemo, type ReactNode } from "react"

import { ko, type Copy } from "./ko.ts"

export type CopyOverrides = {
  [K in keyof Copy]?: Copy[K] extends (...a: never[]) => unknown
    ? Copy[K]
    : Copy[K] extends object
      ? Partial<Copy[K]>
      : Copy[K]
}

const CopyContext = createContext<Copy>(ko)

export function mergeCopy(over: CopyOverrides, base: Copy = ko): Copy {
  const out: Record<string, unknown> = { ...base }
  for (const [k, v] of Object.entries(over)) {
    const b = out[k]
    out[k] =
      v && typeof v === "object" && b && typeof b === "object"
        ? { ...b, ...v }
        : v
  }
  return out as Copy
}

/** 글을 통째로 바꾼다 — 함수 값이 있어 앱의 클라이언트 파일에서 쓴다 */
export function CopyProvider({
  copy,
  children,
}: {
  /** 바꿀 화면 기본 문구 — 묶음마다 준 키만 바뀌고 나머지는 바깥 값(기본 ko) 그대로. 함수 값은 통째로 바뀐다 */
  copy: CopyOverrides
  children: ReactNode
}) {
  const base = useContext(CopyContext)
  const value = useMemo(() => mergeCopy(copy, base), [copy, base])
  return <CopyContext.Provider value={value}>{children}</CopyContext.Provider>
}

export const useCopy = () => useContext(CopyContext)

/** 서버 컴포넌트가 기본 글을 그릴 때 — 글 하나만 클라이언트로 */
export function CopyText({
  pick,
}: {
  pick: "link.newTab" | "emptyValue" | "filter.on" | "filter.off"
}) {
  const c = useCopy()
  const text = {
    "link.newTab": c.link.newTab,
    emptyValue: c.emptyValue,
    "filter.on": c.filter.on,
    "filter.off": c.filter.off,
  }[pick]
  return <>{text}</>
}
