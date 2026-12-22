// 선명한 색 면적 세기(check:accent-area 나) — 화소 RGBA 배열에서 색 목록 가운데 하나와 채널마다 ±tol 안인 화소 수
// 색마다 ±tol 정육면체를 2^24칸 표에 미리 표시하고 화소마다 한 번만 찾는다 — 화소 × 색 이중 반복은 페이지가 길면
//   한 페이지가 시간 제한(LINE_TIMEOUT_MS)을 넘는다(data-table 1,000행 데모를 더한 뒤 라이트 테마 한 번 20초)
// page.evaluate에 그대로 넘기므로 바깥 이름을 쓰지 않는다(함수 하나 안에서 끝남)
export function countVivid(data, colors, tol = 2) {
  const mark = new Uint8Array(1 << 24)
  for (const h of colors) {
    const r0 = parseInt(h.slice(1, 3), 16)
    const g0 = parseInt(h.slice(3, 5), 16)
    const b0 = parseInt(h.slice(5, 7), 16)
    for (let r = Math.max(0, r0 - tol); r <= Math.min(255, r0 + tol); r++)
      for (let g = Math.max(0, g0 - tol); g <= Math.min(255, g0 + tol); g++)
        for (let b = Math.max(0, b0 - tol); b <= Math.min(255, b0 + tol); b++)
          mark[(r << 16) | (g << 8) | b] = 1
  }
  let hit = 0
  for (let i = 0; i < data.length; i += 4)
    hit += mark[(data[i] << 16) | (data[i + 1] << 8) | data[i + 2]]
  return hit
}
