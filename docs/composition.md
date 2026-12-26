# Composition

컴포넌트는 모두 `kriedombu-ui`에서 import합니다.

```tsx
import { Button, Field, FormFrame } from "kriedombu-ui"

<FormFrame aria-label="거래처" onSubmit={save} actions={<Button type="submit">저장</Button>}>
  <Field label="상호" name="company" isRequired />
</FormFrame>
```

컴포넌트마다의 사용법(사용할 때, 사용하지 않을 때, 주요 props, 코드)은 데모 앱의 `/parts/<컴포넌트>`에 있습니다. 데모 앱은 [이 레포에서 개발](./development.md)대로 띄웁니다.

## Parents own spacing

컴포넌트는 바깥 여백(margin)을 내지 않습니다.

- 형제 사이 간격은 배치 컴포넌트(`Stack`, `Row`, `Columns`)의 `gap`으로만 줍니다: `none`, `tight`, `item`, `card`, `section`
- 좁아질 때 접는 것은 `collapseBelow`(부모 너비 임계값)로 정합니다.
- 앱의 미디어 쿼리나 감싼 div의 margin을 쓰지 않습니다.
- 서피스 안에 놓인 패널과 얼럿은 스스로 평평해집니다(테두리, 그림자 없음).

## Don't wrap panels in content-width containers

`Panel`을 `self-start`, `items-start`, `w-fit`, `inline-block` 같은 래퍼 안에 두면 너비가 0이 되고 글이 한 자씩 세로로 섭니다.
`Panel`의 루트가 크기 컨테인먼트 컨테이너(`container-type: inline-size`)라서 제 내용으로 너비를 정하지 않기 때문입니다.

- 래퍼를 늘이거나(`w-full`), `Row`나 `Split`의 영역에 둡니다.
- 부모 너비로 접는 다른 컴포넌트도 같습니다: `DetailList`, 표, `List`, 폼, 카드 그리드, `Banner`, `Disclosure`, `FilterBar`, `Stepper`, `Pagination` 등
- 렌더 검사가 이것을 「크기 0인 칸」으로 잡습니다.

## Card grid

카드의 variant와 그림 비율은 `CardGrid`가 정하고, 안의 카드는 모두 따릅니다.

| 속성 | 값 |
| --- | --- |
| `cardVariant` | `flush`, `inset` |
| `photoRatio` | `1:1`(기본), `4:5`, `2:3`, `3:4`, `4:3`, `16:9`, `16:10` |
| `orientation` | `"horizontal"` — 그림과 글이 가로로 놓인 가로 카드 목록 |

- 카드에는 비율을 적지 않습니다. 그리드 밖 카드만 `ratio`를 적습니다.
- 넣은 그림(`media`)의 비율이 이미지 영역과 다르면 이미지 영역이 이기고, 개발 중 경고가 나옵니다.
- `photo.ratio`는 제거 예정입니다. 아직 받지만 새로 쓰지 않고 `ratio`를 씁니다.

### Horizontal card lists

`CardGrid orientation="horizontal"`은 안의 `ProductCard`와 `LinkCard`를 가로 형태로 그립니다.

- 카드에는 방향을 적지 않습니다. 다르게 적으면 그리드가 이깁니다.
- 최소 열 256으로 끝까지 채웁니다. 페이지 너비 1168에서 네 열, 좁으면 한 열입니다.
- `size`와 `photoRatio`는 받지 않습니다.
- 직접 짠 그리드(`grid-cols-*`)로 가로 카드를 세우지 않습니다.

### Don't hide cards at narrow widths

`max-sm:[&>li:nth-child(n+5)]:hidden`처럼 n번째부터 숨기면 그 너비의 사용자가 항목을 잃습니다(WCAG 1.4.10).
마지막 행 빈칸은 그대로 두고, 행을 맞추려면 앱이 카드 개수(넷, 여섯)를 고릅니다.

## Column splits

| 용도 | 컴포넌트 |
| --- | --- |
| 같은 너비 두세 열 | `Columns` |
| 본문 + 사이드 영역 | `Split` |
| 주 + 보조(대시보드의 차트 + 할 일처럼 2 : 1) | `Split layout="aside"` — 사이드 영역 `asideWidth` 320 또는 256, 부모 800부터 두 열 |
| 좁은 그림 + 글(사이드 영역이 시작 쪽) | `Split layout="aside" asideAt="start"` |
| 왼쪽 필터 영역 | `Split layout="filter"`, `ListPage filter` |

- 비율 열(`2fr 1fr`)은 두지 않습니다.
- `asideAt="start"`에서는 첫째 자식이 시작 영역입니다. 부모 800 아래에서는 위로 쌓이고, 제 너비 그대로 시작선에 맞춥니다. 반반(`half`)으로 그림을 가운데 두지 않습니다.

### Filter column and filter drawer

왼쪽 필터 영역은 컨테이너 760 아래에서 숨습니다. 그때 대신 보일 필터 드로어 버튼은 `FilterToggle` 안에 둡니다(목록 템플릿 안에서는 같은 것인 `ListPageFilterToggle`).
영역과 버튼이 같은 기준으로 바뀌어 둘이 함께 보이지 않습니다.

드로어의 놓임은 `FilterDrawer placement="auto"` 하나로 정합니다. 화면 768 아래는 bottom sheet, 위는 오른쪽 드로어입니다.
화면 너비 클래스(`md:hidden`, `lg:hidden`)로 버튼이나 드로어 두 세트를 숨기지 않습니다.

## Use compound components by name

`SideNav.Root`처럼 점으로 부르는 하위 컴포넌트는 서버 컴포넌트에서 `undefined`가 됩니다("use client" 파일에서 함수에 붙인 값이라서).
같은 컴포넌트를 이름으로도 내보내므로, 서버에서도 이름으로 import합니다.

| 점 표기 | 이름 |
| --- | --- |
| `SideNav.Root` | `SideNavRoot` |
| `SideNav.Trigger` | `SideNavTrigger` |
| `SideNav.RailToggle` | `SideNavRailToggle` |
| `NavDrawer.Row` | `NavDrawerRow` |

```tsx
import { NavDrawer, NavDrawerRow } from "kriedombu-ui"

<NavDrawer items={menu} current={pathname} title="자재몰">
  <NavDrawerRow href="/cart">장바구니</NavDrawerRow>
</NavDrawer>
```

사이드 내비게이션은 앱이 짜지 않고 `AdminFrame`의 `nav`로 넘깁니다([템플릿 선택](./templates.md)).

## App helpers

목록 쿼리, 저장 폼, 멱등성 키, 뒤로·앞으로 때 새로고침은 `kriedombu-ui/app`과 `kriedombu-ui/app/next`에 있습니다.

```tsx
import { useSave } from "kriedombu-ui/app"
import { useListQuery } from "kriedombu-ui/app/next"
```
