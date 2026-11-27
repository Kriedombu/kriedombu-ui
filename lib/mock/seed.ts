// 목 데이터 — 처음 상태(목 리셋이 이것으로 되돌린다). 값은 정해진 식으로 만든다(돌릴 때마다 같다)
// 이름 · 업무 값은 견본이다(화면 정리 가정 A1). 많음 · 긴 문자열은 상태 강제가 여기서 만든 값을 덮어 낸다
import { EN60, KO60 } from "@/lib/screens/copy"
import type {
  Activity,
  Application,
  Comment,
  Order,
  OrderStatus,
  Photo,
  Product,
  ReportTable,
} from "@/lib/screens/types"

const pad = (n: number, w = 2) => String(n).padStart(w, "0")
/** 2026.11.25 꼴(05 여쭘-2) · 값은 ISO */
export const dateText = (iso: string) => iso.slice(0, 10).replaceAll("-", ".")
const dayIso = (d: number) => `2026-11-${pad(Math.max(1, Math.min(30, d)))}`

const BASE = [
  ["이중골 택배 박스", "320×220×150", "25개 묶음", 14500],
  ["삼중골 택배 박스", "450×350×300", "10개 묶음", 23800],
  ["에어캡 롤", "500mm × 50m", "1롤", 12900],
  ["OPP 테이프 투명", "48mm × 80m", "50개 묶음", 31000],
  ["크라프트 테이프", "48mm × 50m", "50개 묶음", 34500],
  ["완충 종이 롤", "380mm × 100m", "1롤", 18700],
  ["지퍼백", "200×300", "100장 묶음", 6900],
  ["택배 봉투 HD", "300×400", "100장 묶음", 15400],
  ["보냉 박스", "중형 25L", "6개 묶음", 27600],
  ["아이스팩", "500g", "40개 묶음", 22000],
  ["스트레치 필름", "500mm × 300m", "4롤 묶음", 41200],
  ["PP 밴드", "15mm × 1,000m", "1롤", 19800],
] as const

export function product(i: number): Product {
  const b = BASE[i % BASE.length]
  const size = ["A", "B", "C"][Math.floor(i / BASE.length) % 3]
  return {
    id: `p${pad(i + 1, 4)}`,
    name: `${b[0]} ${size}-${pad((i % 30) + 10)}`,
    code: `KD-${pad(1000 + i * 7, 5)}`,
    spec: `${b[1]} · ${b[2]}`,
    price: b[3] + (i % 5) * 300,
    stock: i % 9 === 4 ? "out" : i % 7 === 3 ? "low" : "in",
    isNew: i % 6 === 1,
    category: (["box", "wrap", "bag"] as const)[i % 3],
    photos: i % 8 === 0 ? 12 : 3,
    description: `${b[0]}입니다. 평일 오후 2시 전 주문은 당일 출고합니다.`,
  }
}
export const PRODUCT_COUNT = 24
export const MANY = 1240

const ACCOUNTS = ["온누리농산", "바른식품", "한빛상사", "그린팜", "새벽유통"]
const GOODS = [
  "택배 박스 외 3건",
  "에어캡 롤 외 1건",
  "아이스팩 외 5건",
  "OPP 테이프",
  "보냉 박스 외 2건",
]
const STATUSES: OrderStatus[] = [
  "paid",
  "waiting",
  "ready",
  "shipped",
  "canceled",
]
const MANAGERS = ["김민지", "이서연", "최지훈", "정하은", "한도윤"]

function activity(i: number): Activity[] {
  const day = dayIso(26 - (i % 20))
  return [
    {
      who: MANAGERS[i % 5],
      what: "주문을 접수했습니다",
      at: `${day}T09:1${i % 10}:00+09:00`,
      atText: `${dateText(day)} 09:1${i % 10}`,
    },
    {
      who: "박서준",
      what: "결제를 확인했습니다",
      at: `${day}T10:0${i % 10}:00+09:00`,
      atText: `${dateText(day)} 10:0${i % 10}`,
    },
  ]
}

export function order(i: number): Order {
  const day = dayIso(26 - (i % 20))
  const lines = [
    { name: product(i).name, qty: (i % 4) + 1, price: product(i).price },
    { name: product(i + 3).name, qty: 2, price: product(i + 3).price },
  ]
  return {
    id: `OR-${3000 + i}`,
    account: ACCOUNTS[i % ACCOUNTS.length],
    goods: GOODS[i % GOODS.length],
    status: STATUSES[i % STATUSES.length],
    amount: lines.reduce((a, l) => a + l.qty * l.price, 0),
    date: day,
    dateText: dateText(day),
    manager: MANAGERS[i % 5],
    phone: `010-${pad(1000 + i, 4)}-${pad(5678 - i, 4)}`,
    address: "경기도 성남시 분당구 판교로 1 크리돔부빌딩 3층",
    memo: i % 3 === 0 ? "오전 배송을 부탁드립니다." : "",
    lines,
    activity: activity(i),
    file:
      i % 4 === 1
        ? null
        : {
            name: `거래명세서-${3000 + i}.pdf`,
            size: 182_400 + i * 1000,
            href: `/api/orders/OR-${3000 + i}/file`,
          },
    version: 1,
  }
}
export const ORDER_COUNT = 23

export function application(i: number): Application {
  const day = dayIso(27 - (i % 25))
  const rooms = ["소강당", "세미나실 A", "세미나실 B", "회의실 3"]
  return {
    id: `ap-${pad(i + 1, 3)}`,
    title: `${(i % 3) + 11}월 정기 대관 — ${rooms[i % 4]}`,
    applicant: `${ACCOUNTS[i % 5]} ${MANAGERS[(i + 2) % 5]}`,
    date: day,
    dateText: dateText(day),
    status: (["new", "review", "done"] as const)[i % 3],
    memo: i % 2 ? "의자 배치를 강의식으로 부탁드립니다." : "",
    people: String(20 + (i % 6) * 10),
    version: 1,
  }
}
export const APPLICATION_COUNT = 12

export function comment(i: number): Comment {
  return {
    id: `c${i + 1}`,
    who: MANAGERS[i % 5],
    text: [
      "2절의 이용 시간을 오후 6시까지로 고쳐 주십시오.",
      "음향 장비 사용료가 빠졌습니다.",
      "확인했습니다. 다음 판에서 고치겠습니다.",
      "주차 안내 문장이 두 번 나옵니다.",
      "좋습니다. 승인 요청을 올려 주십시오.",
    ][i % 5],
    atText: `2026.11.${pad(20 + (i % 7))} 1${i % 10}:${pad((i * 7) % 60)}`,
  }
}

export const REVIEW_DOC = [
  [
    "1. 대관 목적",
    "지역 농산물 직거래 장터의 판매자 교육을 위해 소강당을 빌립니다. 교육은 두 번에 나누어 합니다.",
  ],
  [
    "2. 이용 시간",
    "2026.12.05 오전 9시부터 오후 5시까지 이용합니다. 준비와 정리 시간을 포함합니다.",
  ],
  [
    "3. 인원과 배치",
    "참가자는 80명입니다. 의자는 강의식으로 놓고 앞쪽에 책상 둘을 둡니다.",
  ],
  [
    "4. 장비",
    "빔 프로젝터와 무선 마이크 둘을 씁니다. 음향 장비는 기관의 것을 빌립니다.",
  ],
  ["5. 식음료", "생수만 반입합니다. 음식물은 반입하지 않습니다."],
  [
    "6. 주차",
    "참가자 차량은 지하 주차장을 씁니다. 주차권은 행사장 입구에서 나눠 줍니다.",
  ],
  ["7. 안전", "비상구 앞에 물건을 두지 않습니다. 안전 요원 한 명을 둡니다."],
  ["8. 연락처", "담당자 김민지 010-1234-5678입니다."],
] as const

const svg = (label: string, hue: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="hsl(${hue} 30% 86%)"/><text x="200" y="210" font-size="40" text-anchor="middle" fill="hsl(${hue} 30% 30%)">${label}</text></svg>`
  )}`
export const photo = (i: number): Photo => ({
  id: `ph${i + 1}`,
  name: `상품-사진-${i + 1}.png`,
  src: svg(`사진 ${i + 1}`, (i * 47) % 360),
})
export const newPhotoSrc = svg

const month = (m: number) => `2026.${pad(m)}`
export function reportTables(rows = 6): ReportTable[] {
  return [
    {
      id: "monthly",
      title: "월별 매출",
      columns: [
        { id: "month", label: "월" },
        { id: "orders", label: "주문 수", isNumeric: true },
        { id: "amount", label: "매출", isNumeric: true },
        { id: "refund", label: "환불", isNumeric: true },
      ],
      rows: Array.from({ length: rows }, (_, i) => ({
        month: month((i % 12) + 1),
        orders: (120 + i * 13).toLocaleString("ko-KR"),
        amount: `${(4_820_000 + i * 310_000).toLocaleString("ko-KR")}원`,
        refund: i % 4 === 2 ? "" : `${(i * 12_000).toLocaleString("ko-KR")}원`,
      })),
    },
    {
      id: "accounts",
      title: "거래처별 매출",
      columns: [
        { id: "account", label: "거래처" },
        { id: "orders", label: "주문 수", isNumeric: true },
        { id: "amount", label: "매출", isNumeric: true },
      ],
      rows: Array.from({ length: rows }, (_, i) => ({
        account: ACCOUNTS[i % 5] + (i >= 5 ? ` ${Math.floor(i / 5) + 1}` : ""),
        orders: String(30 + i * 3),
        amount: `${(1_200_000 + i * 98_000).toLocaleString("ko-KR")}원`,
      })),
    },
    {
      id: "goods",
      title: "상품별 판매",
      columns: [
        { id: "name", label: "상품" },
        { id: "code", label: "상품 코드" },
        { id: "qty", label: "판매 수량", isNumeric: true },
        { id: "amount", label: "매출", isNumeric: true },
      ],
      rows: Array.from({ length: rows }, (_, i) => ({
        name: product(i).name,
        code: product(i).code,
        qty: String(40 + i * 7),
        amount: `${(product(i).price * (40 + i * 7)).toLocaleString("ko-KR")}원`,
      })),
    },
    {
      id: "returns",
      title: "반품",
      columns: Array.from({ length: 16 }, (_, c) => ({
        id: `c${c}`,
        label: c === 0 ? "반품 번호" : `항목 ${c}`,
        isNumeric: c > 0,
      })),
      rows: Array.from({ length: Math.min(rows, 6) }, (_, i) => ({
        ...Object.fromEntries(
          Array.from({ length: 16 }, (_, c) => [
            `c${c}`,
            c === 0 ? `RT-${200 + i}` : String((i + 1) * c),
          ])
        ),
      })),
    },
  ]
}

/** 긴 문자열 — 한글 60자와 영문 한 낱말 60자를 번갈아 */
export const longText = (i: number) => (i % 2 ? EN60 : KO60)
