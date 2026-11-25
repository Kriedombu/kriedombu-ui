import type { NextRequest } from "next/server"

import type { ItemQuery, ItemSort } from "@/lib/api/types"
import { respond } from "@/lib/mock/http"
import { listItems } from "@/lib/mock/service"

// GET /api/items — 계약 listItems. 조건이 틀리면 목이 400(problem+json)으로 답한다
export function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams
  const text = (k: string) => p.get(k) ?? undefined
  const num = (k: string) => (p.has(k) ? Number(p.get(k)) : undefined)
  const query: ItemQuery = {
    q: text("q"),
    location: text("location"),
    category: text("category"),
    available: p.get("available") === "true" || undefined,
    sort: text("sort") as ItemSort | undefined,
    page: num("page"),
    size: num("size"),
  }
  return respond(listItems(query))
}
