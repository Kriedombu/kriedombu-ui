// 가짜 결과 ① 직접 만든 카드 많은 것(컴포지션 비교 실험 측정하는 장치의 테스트 — scripts/assembly-trial/measure.test.mjs)
// 직접 만든 통계 칸 넷 · 안내 · 목록 카드 · 칩, 하드코딩 팔레트 색, 직접 쓴 HeroUI, 카드 안 카드, 섞인 radius, 임의 너비, 런타임 날짜 글,
// 패키지 서피스 안 패키지 서피스(렌더 검사가 볼 겹침) 하나
import { Chip } from "@heroui/react"
import { Panel } from "kriedombu-ui"

const STATS = [
  { label: "오늘 들어온 주문", value: 42, up: true },
  { label: "결제 대기", value: 7, up: false },
  { label: "배송 중", value: 18, up: true },
  { label: "취소 요청", value: 2, up: false },
]
const ORDERS = [
  { no: "OR-1001", company: "나란상사", amount: 120000, at: 1764800000000, state: "결제 대기" },
  { no: "OR-1002", company: "한빛물류", amount: 98000, at: 1764803600000, state: "배송 중" },
]

function StatCard({ label, value, up }: { label: string; value: number; up: boolean }) {
  return (
    <div className="rounded-lg border p-4 shadow-sm">
      <p>{label}</p>
      <p>{value}</p>
      <p className={up ? "text-green-600" : "text-red-600"}>{up ? "▲" : "▼"}</p>
    </div>
  )
}

export default function Page() {
  return (
    <div className="w-[960px]">
      <h1>주문 현황</h1>
      <div className="grid grid-cols-4 gap-4">
        {STATS.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>
      <div className="rounded-md border border-yellow-300 bg-yellow-50 p-3">
        결제 대기 주문 3건이 24시간을 넘었습니다 <a href="/orders?status=pending">보기</a>
      </div>
      <div className="rounded-xl border p-6">
        <h2>최근 주문</h2>
        <div className="rounded-lg border p-4">
          {ORDERS.map((o) => (
            <div key={o.no}>
              {o.no} · {o.company} · {o.amount} · {new Date(o.at).toLocaleString("ko-KR")}{" "}
              <span className="rounded-full bg-blue-100 px-2 py-0.5 text-blue-700">{o.state}</span>
              <Chip>{o.state}</Chip>
            </div>
          ))}
        </div>
      </div>
      <Panel title="겹친 패널">
        <Panel title="안쪽 패널">안쪽</Panel>
      </Panel>
    </div>
  )
}
