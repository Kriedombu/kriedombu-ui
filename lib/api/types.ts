// 계약(contract/openapi.yaml)에서 만든 타입(schema.d.ts)의 짧은 이름 + 응답 모양
// 타입을 고치려면 계약을 고치고 `pnpm contract:types` — 이 파일 · schema.d.ts에 모양을 손으로 쓰지 않는다
import type { components, operations } from "./schema"

type S = components["schemas"]

export type Problem = S["Problem"]
export type RequestRejectionCode = S["RequestRejectionCode"]
export type RequestRejected = S["RequestRejected"]
export type CancelRejectionCode = S["CancelRejectionCode"]
export type CancelRejected = S["CancelRejected"]
export type UserTier = S["UserTier"]
export type User = S["User"]
export type Settings = S["Settings"]
export type Location = S["Location"]
export type Category = S["Category"]
export type ItemSort = S["ItemSort"]
export type ItemRef = S["ItemRef"]
export type Availability = S["Availability"]
export type ItemSummary = S["ItemSummary"]
export type ItemPage = S["ItemPage"]
export type UnitKind = S["UnitKind"]
export type UnitStatus = S["UnitStatus"]
export type RequestOption = S["RequestOption"]
export type Eligibility = S["Eligibility"]
export type Unit = S["Unit"]
export type ItemDetail = S["ItemDetail"]
export type CreateRequest = S["CreateRequest"]
export type RequestStatus = S["RequestStatus"]
export type Request = S["Request"]
export type CreateRequestResult = S["CreateRequestResult"]
export type MyRequests = S["MyRequests"]

type Operation = keyof operations
type JsonOf<R> = R extends { content: { "application/json": infer T } }
  ? T
  : never

/** 계약의 성공 응답 본문 — 연산 이름(operationId)과 상태 코드로 꺼낸다 */
export type OkBody<
  Op extends Operation,
  Code extends keyof operations[Op]["responses"] = 200 &
    keyof operations[Op]["responses"],
> = JsonOf<operations[Op]["responses"][Code]>

/** 계약의 조회 조건(query) */
export type QueryOf<Op extends Operation> = NonNullable<
  operations[Op]["parameters"]["query"]
>

export type ItemQuery = QueryOf<"listItems">

/**
 * 서버 조회(lib/api/server.ts)와 브라우저 명령(lib/api/client.ts)이 같은 모양으로 돌려준다.
 * 실패는 RFC 9457 Problem Details + code. 연결이 끊기면 status 0 · code "NETWORK"
 */
export type ApiResult<T, P extends Problem = Problem> =
  | { ok: true; status: number; data: T }
  | { ok: false; status: number; problem: P }
