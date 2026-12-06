---
"kriedombu-ui": patch
---

Claude Code 훅(`hook lint` · `hook stop`)이 맥 한글 폴더 아래 앱에서도 돕니다(결정 158).

- 프로젝트 폴더(`CLAUDE_PROJECT_DIR` · 입력 cwd)와 고친 파일 경로를 디스크 표기로 바꿔 씁니다. 맥은 한글 이름을 NFD(자모 분해)로 두는데 Claude Code는 NFC로 넘겨, `hook stop`의 next build가 React를 두 벌 실어 「reading 'useContext'」로 깨지고 `hook lint`는 표기가 섞이면 조용히 건너뛰었습니다.
- `check` 인자 · 한 벌 검사(`copies`)의 앱 폴더도 같은 길입니다.
- next build가 실패하면 전체 출력을 파일(임시 폴더 `kriedombu-ui/next-build-<폴더 해시>.log`)로 남기고 그 경로를 실패 줄에 적습니다.

API는 바뀌지 않았습니다. Stop 명령에서 `CLAUDE_PROJECT_DIR`을 `process.cwd()`로 바꿔 넘기던 앱 우회는 걷을 수 있습니다(README 15절 설정 그대로).
