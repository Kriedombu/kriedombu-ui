---
"kriedombu-ui": minor
---

가운데 한 장 틀(`FocusPage`)이 판과 페이지 제목을 그립니다 — `header` · `top` · `notice`(결정 162 · 빈틈 G15).

- `header`(제목 · 설명 · `isHidden`만)를 주면 틀이 판(`Panel`)을 그리고 판 안 맨 위에 제목 h1(`--kui-t` 700 — 다른 페이지 틀 제목과 같은 크기)과 설명(`--kui-x` 흐린 색)을 둡니다. 제목 ↔ 설명 · 머리 ↔ 폼 사이는 `--kui-k`입니다. `children`은 판 안 내용(폼)입니다.
- `top`은 판 위 앱 노드(로고 줄 — 고리 + 이름)이고, `notice`는 판 밖 위 알림 자리(로그인 실패 `Alert`)입니다. 한 열 사이는 16 그대로입니다.
- 상태 · 번호 · 띠 · 제목 크기 · 머리 행동은 받지 않습니다(tsc 오류).
- 조립 린트 `no-page-skeleton`이 `SectionHead level={1}`도 빨강으로 칩니다 — 페이지 제목(h1)을 구역 머리로 만드는 두 번째 길이었습니다. 메시지가 `FocusPage header.title`을 안내합니다.
- `header` 없이 쓰던 옛 꼴(`children`이 한 열 그대로 — 판을 앱이 그림)도 받습니다. 이때 `top` · `notice`는 `children` 앞에 섭니다.

옮기는 법 — 판 안 `SectionHead level={1}`이나 날 `h1`로 제목을 그리던 로그인 화면:

```tsx
// 전
<FocusPage>
  <p>{logo}</p>
  {failed && <Alert … />}
  <Panel as="div">
    <SectionHead title="로그인" level={1} description="관리자 계정으로 들어갑니다." />
    <form>…</form>
  </Panel>
</FocusPage>
// 뒤
<FocusPage
  header={{ title: "로그인", description: "관리자 계정으로 들어갑니다." }}
  top={<p>{logo}</p>}
  notice={failed && <Alert … />}
>
  <form>…</form>
</FocusPage>
```

제목 크기가 `SectionHead`(`--kui-s`)에서 `--kui-t`로 한 단계 커집니다.
