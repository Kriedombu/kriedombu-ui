"use client"

// 하이드레이션 전 제출 막기(결정 198 ③ · 05 동작 105) — FormFrame이 action 없이 아직 붙지 않은 동안 켠다.
// 안의 제출 버튼(Button type="submit")은 모양 그대로 aria-disabled(05 「105」)가 된다. 막는 일 자체는 폼의 method="dialog"가 한다
import { createContext, useContext } from "react"

export const FormGate = createContext(false)

/** 하이드레이션 전 제출을 막는 폼 안인가 */
export const useFormGate = () => useContext(FormGate)
