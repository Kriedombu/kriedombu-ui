// GET 거래명세서 받기(상세r 파일r) — 견본 글 파일
import { getRoute } from "@/lib/mock/route"

export const GET = async (
  req: Request,
  rc: { params: Promise<Record<string, string>> }
) => {
  const r = await getRoute(
    "admin",
    () => ({ status: 200, ok: true, body: null }),
    { admin: true }
  )(req, rc)
  if (r.status !== 200) return r
  const { id } = await rc.params
  return new Response(`거래명세서 ${id}\n견본 파일입니다.\n`, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "content-disposition": `attachment; filename="statement-${id}.txt"`,
    },
  })
}
