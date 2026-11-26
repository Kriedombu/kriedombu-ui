# 플랫폼 후보 기록

**기준 보일러플레이트 버전**: `v0.6` · 커밋 `c381113` · 트리 `65a07b1` — `~/Documents/외주/fullstack-boilerplate-user-web` 에서 `git archive`(2026-11-26). 첫 커밋은 겹친 셋(`.gitignore` · `CLAUDE.md` · `docs/platform-notes.md`)을 뺀 파일이 태그와 바이트까지 같다 · 워크플로 판 `cfc726a`(팩토리 커밋 — 2026-11-25)

보일러플레이트를 개선할 만한 것을 그 자리에서 한 줄씩 남긴다. W8 역반영이 원료로 읽는다.

- 사본 검사 `scripts/check-copies.mjs` — HeroUI · react-aria · React가 두 벌 설치되면 문맥과 토스트 저장소가 갈린다. 앱의 게이트에 넣을 만하다(2026-11-26 · 64)
- react-aria 토스트 자리는 토스트가 뜰 때 생겨 F6 랜드마크에 등록되지 않는다 — HeroUI 3.2.6의 `Toast.Provider`를 쓰는 앱도 F6이 안 된다(2026-11-26 · 64에서 실측)
