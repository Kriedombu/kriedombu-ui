---
"kriedombu-ui": minor
---

상세 틀(`DetailPage`)의 본문 칸(사진 칸)도 내릴 때 자리째 따라옵니다 — `mainSticky`(결정 162 · 빈틈 G17).

- `mainSticky`는 `asideSticky`와 따로 켜고 끕니다(둘 다 켤 수 있음). 옆칸이 있는 두 열일 때만 따라오고(옆칸 320 · 256은 부모 너비 800부터 · 반반은 760부터), 한 열에서는 따라오지 않습니다.
- 위치 · 잣대는 옆칸 따라옴과 같습니다 — 헤더 아래 `--sec`에 붙고, 본문 칸이 쓸 수 있는 높이(`--kui-screen-h` − 헤더 − 위 틈)보다 길면 따라오지 않습니다. 높이 480 아래 화면은 자바스크립트 전에도 따라오지 않습니다(WCAG C34).
- 칸마다 따로 잽니다 — 둘 다 켜면 짧은 칸은 따라오고 긴 칸은 풀립니다(펼침 묶음이 열려 구매 칸이 길어지면 사진 칸만 따라옴).

옮기는 법 — 사진 칸에 손으로 `sticky`를 걸던 상품 상세(`kui-allow no-hand-sticky`):

```tsx
// 전
<DetailPage asideWidth="half" asideSticky aside={buy}>
  {/* kui-allow no-hand-sticky: … */}
  <div className="@min-[760px]:sticky @min-[760px]:top-(--kui-header-h)">{gallery}</div>
</DetailPage>
// 뒤
<DetailPage asideWidth="half" asideSticky mainSticky aside={buy}>
  {gallery}
</DetailPage>
```

위 틈이 0에서 `--sec`(compact 24 · regular 32 · roomy 40)로 바뀝니다 — 옆칸과 윗선이 맞습니다.
