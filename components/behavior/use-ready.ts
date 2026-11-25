"use client"

import { useSyncExternalStore } from "react"

const noop = () => () => {}

/** 붙었으면 true — 서버와 첫 그림은 false(명세 105) */
export const useReady = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false
  )
