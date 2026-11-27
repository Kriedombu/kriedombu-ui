// GET 서버 효과 수 — 시험이 「두 번 눌러도 한 번」을 서버 쪽에서 센다. 검토 모드에서만(일반 빌드는 404)
import { reviewOnly } from "@/lib/mock/route"
import { store } from "@/lib/mock/store"

export const GET = reviewOnly((req) => Response.json(store(req).db.effects))
