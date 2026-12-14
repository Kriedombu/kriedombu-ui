// 89 색 자리 표시자의 색 번호 — 시드 글 → 1 … TONE_COUNT. 같은 시드는 늘 같은 색(목록 · 상세가 같은 표지)
// 색 수 여섯은 Carbon for IBM Products UserAvatar의 색 여섯(cyan · gray · green · magenta · purple · teal — 시드마다 사용자 아바타 색을 고르는 자리) ·
//   색 값은 그 여섯과 색상각이 가장 가까운 Radix 스케일 — 테마 역할 --placeholder-n(components/theme/placeholder.ts)
// 해시: FNV-1a 32비트(IETF draft-eastlake-fnv) + 마지막 섞기 MurmurHash3 fmix32 — FNV-1a만으로는 마지막 비트가 글자 코드 짝홀의 합이라
//   % 6이 그 짝홀을 물려받는다(숫자 합이 늘 짝수인 13자리 체크 숫자 형식 시드가 세 색에만 몰림 — 웹 보일러플레이트 placeholder-tone.ts 실측)
// 고르게 나뉘는지는 scripts/check-theme.mjs ⑦이 시드 세트 셋으로 검사한다. 이 파일은 아무것도 import하지 않는다(node가 바로 import)
export const TONE_COUNT = 6;
export function photoTone(seed) {
    let h = 0x811c9dc5;
    for (const ch of seed) {
        h ^= ch.codePointAt(0) ?? 0;
        h = Math.imul(h, 0x01000193) >>> 0;
    }
    h ^= h >>> 16;
    h = Math.imul(h, 0x85ebca6b) >>> 0;
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35) >>> 0;
    h ^= h >>> 16;
    return ((h >>> 0) % TONE_COUNT) + 1;
}
