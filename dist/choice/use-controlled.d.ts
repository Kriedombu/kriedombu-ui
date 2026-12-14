/** 제어됨(value) · 조절 안 됨(defaultValue) 둘 다 — 값이 같으면 알리지 않는다 */
export declare function useControlled<T>(value: T | undefined, defaultValue: T, onChange?: (v: T) => void): [T, (v: T) => void];
