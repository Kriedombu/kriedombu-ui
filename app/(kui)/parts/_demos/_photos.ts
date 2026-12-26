// 데모의 그림 — 인터넷 없이 열리게 그려 넣는다(복원-A SHOTS). 크기를 적어 세 엔진이 같은 크기로 읽는다
const draw = (body: string, bg = "#efece6", w = 400, h = 400) =>
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`
  )
const C1 = "#c99b63"
const C2 = "#b08150"
const C3 = "#dcb684"
const LN = "#8a6238"

export const SHOTS = [
  draw(
    `<path d="M200 90l120 60v130l-120 60-120-60V150z" fill="${C1}"/><path d="M200 90l120 60-120 60-120-60z" fill="${C3}"/><path d="M200 210v130l120-60V150z" fill="${C2}"/><path d="M140 120l120 60v36" fill="none" stroke="${LN}" stroke-width="6"/>`
  ),
  draw(
    `<rect x="90" y="110" width="220" height="180" fill="${C1}"/><path d="M90 170h220M90 230h220" stroke="${C2}" stroke-width="4"/><rect x="176" y="110" width="48" height="60" fill="${C3}"/>`,
    "#e9eef0"
  ),
  draw(
    `<path d="M80 180l120-50 120 50-120 50z" fill="${C2}"/><path d="M80 180v90l120 50v-90zM320 180v90l-120 50v-90z" fill="${C1}"/><path d="M80 180l-30-50 120-50 30 50zM320 180l30-50-120-50-30 50z" fill="${C3}"/>`,
    "#f2efe9"
  ),
  draw(
    `<path d="M60 240q20-50 40 0t40 0 40 0 40 0 40 0 40 0 40 0" fill="none" stroke="${C2}" stroke-width="10"/><path d="M60 205h280M60 275h280" stroke="${C1}" stroke-width="14"/>`,
    "#eceae4"
  ),
  draw(
    `<g fill="${C1}" stroke="${LN}" stroke-width="4"><rect x="80" y="230" width="110" height="80"/><rect x="210" y="230" width="110" height="80"/><rect x="145" y="140" width="110" height="80"/></g>`,
    "#e8ebe6"
  ),
]
/** 세로로 긴 병(1:1 안에서 contain이면 다 보인다) */
export const BOTTLE = draw(
  `<rect x="150" y="80" width="100" height="640" rx="30" fill="#7d8f6b"/><rect x="180" y="20" width="40" height="80" fill="#5f6e50"/>`,
  "#dfe6da",
  400,
  800
)
/** 화면 캡처 · 움직이는 예시 한 장 — 800×500(16:10). 창 머리줄 · 목록 · 버튼이 있는 화면 그림 */
export const SCREEN = draw(
  `<rect x="40" y="40" width="720" height="420" rx="12" fill="#fbfaf7" stroke="${LN}" stroke-width="4"/><path d="M40 92h720" stroke="${LN}" stroke-width="4"/><g fill="${C2}"><circle cx="74" cy="66" r="9"/><circle cx="102" cy="66" r="9"/><circle cx="130" cy="66" r="9"/></g><rect x="72" y="124" width="200" height="304" rx="8" fill="${C3}"/><g fill="${C1}"><rect x="304" y="124" width="424" height="40" rx="6"/><rect x="304" y="184" width="424" height="40" rx="6"/><rect x="304" y="244" width="424" height="40" rx="6"/></g><rect x="568" y="372" width="160" height="56" rx="8" fill="${LN}"/>`,
  "#e9eef0",
  800,
  500
)
/** 하이드레이션 전에 깨지는 주소(바로 실패) */
export const BROKEN = "data:image/png;base64,iVBORw0KGgo="
/** 404 — 서버가 없다고 답한다 */
export const MISSING = "/kui-missing/photo.png"
/** 테스트가 늦게 답하게 가로채는 주소(가로채지 않으면 404) */
export const SLOW = "/kui-slow/photo.svg"
