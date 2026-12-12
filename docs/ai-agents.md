# AI agents

에이전트(Claude Code 등)가 이 패키지로 화면을 구성할 때 읽는 자료와, 어기면 걸리는 장치입니다.
모두 패키지에 함께 포함되므로 설치한 버전과 늘 같습니다.

| 장치 | 무엇 | 위치 |
| --- | --- | --- |
| [컴포넌트 매니페스트](#component-manifest) | 컴포넌트마다 사용할 때, 속성, 코드 예, 놓일 위치 | `dist/manifest/` |
| [예제 페이지](#example-pages) | 템플릿마다 정답 예 페이지 | `dist/examples/` |
| [앱 AGENTS.md 샘플](#sample-app-agentsmd) | 읽을 경로와 끝내기 전 검사 명령 | `dist/manifest/AGENTS.md` |
| [컴포지션 린트](./checks.md#composition-lint) | 16규칙 — 메시지마다 대신 쓸 컴포넌트 | `kriedombu-ui/eslint` |
| [컴포지션 검사, 렌더 검사](./checks.md#composition-check) | 컴포넌트 오버라이드, 그려진 페이지 | `kriedombu-ui check`, `render` |
| [Claude Code 훅](#claude-code-hooks) | 고칠 때마다 린트, 끝낼 때 검사 | `kriedombu-ui/claude-settings.json` |

## Component manifest

- `dist/manifest/index.json`: 목차(그룹, 단계, 예제 페이지)
- `dist/manifest/components/<이름>.json`: 컴포넌트 하나

컴포넌트 파일에 담긴 것:

| 필드 | 뜻 |
| --- | --- |
| 사용할 때 | 이 컴포넌트를 고를 자리 |
| 속성 | 형, 필수 여부, 기본값 |
| 코드 예 | 컴파일해 본 예 셋 |
| `layer` | Atomic Design 단계 |
| `allowedIn` | 놓일 위치 |
| `mustNotContain` | 안에 두지 않는 것 |
| `replaces` | 이 컴포넌트가 대신하는 직접 만든 패턴 |

형식은 Storybook 컴포넌트 매니페스트에 컴포지션 필드를 더한 것입니다. 컴포지션 필드는 컴포지션 린트와 렌더 검사가 읽는 것과 같은 데이터입니다.

## Example pages

`dist/examples/<slug>.tsx`는 템플릿 열 개의 정답 예입니다. 템플릿 밖의 오류 화면 셋과 패널 에러 바운더리도 함께 있습니다([오류 화면](./getting-started.md#6-error-screens)). 템플릿과 파일의 짝은 [템플릿 선택](./templates.md#example-pages-and-sample-screens)에 있습니다.

## Sample app AGENTS.md

`dist/manifest/AGENTS.md`에는 읽을 경로와 끝내기 전 검사 명령만 적었습니다. 앱 루트의 `AGENTS.md`에 옮깁니다.

## Claude Code hooks

패키지의 `kriedombu-ui/claude-settings.json`과 같은 글입니다. 앱의 `.claude/settings.json`에 옮깁니다.

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write|MultiEdit",
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PROJECT_DIR\"/node_modules/.bin/kriedombu-ui hook lint",
            "timeout": 60
          }
        ]
      }
    ],
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PROJECT_DIR\"/node_modules/.bin/kriedombu-ui hook stop",
            "timeout": 300
          }
        ]
      }
    ]
  }
}
```

### On every edit (`hook lint`)

- 고친 파일에 컴포지션 린트를 돌립니다.
- 검사할 폴더 안 파일이면 오버라이드 검사도 돌립니다.
- 걸리면 종료 코드 2로 메시지를 에이전트에게 돌려줍니다.

### On stop (`hook stop`)

- 앱 전체에 `check`를 돌립니다.
- package.json의 `"kriedombu-ui"` 필드에 적은 페이지를 `render`로 검사합니다.
- 걸리면 에이전트가 끝내지 못하고 고칩니다.

package.json의 `"kriedombu-ui"` 필드:

| 키 | 뜻 |
| --- | --- |
| `check` | 검사할 폴더. 없으면 `app`, `src`, `components`, `lib`, `hooks` |
| `render.paths` | 검사할 페이지 |
| `render.setup` | 로그인 뒤 화면이면 setup 모듈 |
| `render.env` | 검토·테스트 빌드에서만 로그인을 여는 앱이면, 훅이 띄우는 `next build`, `next start`에 넘길 환경. 예: `{ "NEXT_PUBLIC_REVIEW": "1" }` |

### Which server is checked

훅은 이 앱의 서버만 검사합니다.

1. 이 앱의 `next dev`가 떠 있으면 그것을 씁니다(`.next/dev/lock`의 주소).
2. 없으면 `next build` 뒤 빈 포트에 `next start`를 띄워 검사하고 끕니다. 빌드가 실패해도 끝내지 못하고, 전체 출력 파일의 경로를 함께 알립니다.

- 다른 주소에 떠 있는 서버는 검사하지 않습니다(옛 `render.baseURL`은 쓰지 않음).
- 검사하지 못하면(Playwright 없음 등) 한 번 막고, 그 뒤 다시 끝낼 때는 막지 않습니다.
- 맥의 한글 폴더에서도 앱이 따로 맞추지 않고 위 설정 그대로 씁니다. 훅이 경로를 디스크 표기로 바꿉니다.

### Build output folder caveats

- 훅은 일반 `next build`로 기본 출력 폴더(`.next`)에 빌드합니다. 검토·테스트 빌드를 같은 `.next`에 두고 그 빌드를 검사하는 앱 게이트가 있으면, 훅이 돈 뒤 일반 빌드를 검사하게 됩니다. 검토 빌드는 다른 출력 폴더에 두거나, 앱 게이트가 검토 빌드인지 확인하고 아니면 멈추게 합니다.
- `render.env`로 출력 폴더(`distDir`)를 바꾸면 Next가 빌드 때 앱 `tsconfig.json`의 `include`에 그 폴더의 형 파일을 더합니다. `tsconfig.json`이 바뀌지 않게 하려면 그 빌드가 따로 쓸 tsconfig(`next.config`의 `typescript.tsconfigPath`)도 같은 환경으로 넘깁니다.
