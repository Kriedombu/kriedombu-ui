# Theming

## Create your theme

시드 색 하나로 라이트와 다크 한 세트를 만듭니다.

```bash
npx kriedombu-ui theme --seed "#2d76c5" > theme.css
```

만든 값은 대비 검사를 거칩니다. 명령의 다른 옵션은 [명령](./api.md#commands)에 있습니다.

### Apps that pick a preset per page

`<html>`에 맞는 루트 선택자를 `root`로 줍니다.
라이트와 다크 값이 루트와 그 아래 스코프 두 형식으로 나와서, `Scope mode`와 거기서 연 다이얼로그, 목록, 토스트가 그 테마의 값을 받습니다.

```ts
import { createTheme, themeToCss } from "kriedombu-ui/theme"

const css = themeToCss(createTheme({ seed: "#dc284c" }), {
  root: ':root[data-preset="sale"]',
  extra: { hero: { light: "#222f3f", dark: "#1b2433" } },
})
```

- 역할 밖 앱 값은 `extra`로 같은 블록에 넣습니다. 글 하나면 두 모드가 같은 값입니다.
- 명령으로는 `--root 선택자`, `--extra 이름=값`입니다(모드 하나만이면 `이름.dark=값`).
- 테마 블록을 `:root[data-theme="dark"]`처럼 `<html>`에만 묶어 직접 쓰면 `kriedombu-ui check`가 실패입니다.

## Scope

`Scope`는 화면 한 영역의 밀도, radius, 다크, 테마 이름을 바꿉니다.

```tsx
import { Panel, Scope, useScope } from "kriedombu-ui"

<Scope density="roomy">
  <Panel title="안내">{children}</Panel>
</Scope>
const { density } = useScope()
```

- 안의 컴포넌트와 거기서 연 다이얼로그, 목록, 토스트가 같은 값을 물려받습니다. div에 `data-density`만 적으면 포털로 뜨는 것이 물려받지 못합니다.
- `useScope`는 지금 스코프의 값을 읽습니다. 앱이 직접 포털을 만들 때 씁니다.
- `mode`는 그 앱 테마의 다크, 라이트 값을 따릅니다. 겹친 스코프는 가장 가까운 `mode`를 따릅니다(다크 스코프 안 라이트 스코프는 라이트).
- 스코프는 바탕을 칠하지 않습니다. 홍보 패널의 짙은 바탕은 반전 패널 역할이 줍니다: `--inverse`, `--inverse-foreground`, `--inverse-muted`, `--inverse-link`, `--inverse-focus`(라이트에서 짙고 다크에서 옅음).

## Customize UI copy

컴포넌트 안의 글(닫기, 복사, 새 탭 안내 등)은 한국어 한 세트가 기본입니다. 바꿀 글만 `CopyProvider`에 줍니다.

```tsx
import { CopyProvider, mergeCopy } from "kriedombu-ui"

const COPY = { copy: { label: "복사하기" } }

<CopyProvider copy={COPY}>{children}</CopyProvider>
const full = mergeCopy(COPY)
```

- 글에 함수 값이 있어서, 앱의 클라이언트 파일("use client")에서 감쌉니다.
- `mergeCopy`는 기본 글에 바꿀 글을 겹친 한 세트를 돌려줍니다.
