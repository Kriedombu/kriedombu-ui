// 테스트 앱(check:kit) — 쓰는 앱의 형태 그대로: eslint-config-next 뒤에 kriedombu-ui/eslint(레포 원본)를 펼친다
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"

import { kuiLint } from "../../../components/lint/index.ts"

const config = [...nextVitals, ...nextTs, ...kuiLint]

export default config
