---
"kriedombu-ui": minor
---

`FormDialog`의 닫기 × 이름이 「{제목} 닫기」가 됐습니다(제목이 글일 때 — `Drawer`와 같은 패턴. 제목이 글이 아니면 그대로 「창 닫기」). 이름을 정하려면 `closeLabel`(`Drawer` · `BottomSheet`와 같은 이름)을 씁니다. 스크린 리더의 버튼 목록에서 ×와 바닥의 「취소」가 갈립니다. `cancel`에 「닫기」나 × 이름과 같은 글을 주면 개발 모드에서 경고합니다 — 보내지 않고 닫는 버튼은 「취소」(Carbon Modal)입니다. 문구 키 `form.closeOf(title)`를 더했습니다.
