# D18 — 하이드레이션 전 제출 패턴(`useReady` 방향) 조사

- 레포: `../kriedombu-ui`(master 8876923 · 2026-12-12) — 읽기만 했습니다. 고친 파일 · 커밋 0
- 말 설명: **하이드레이션 전** = 서버가 그린 HTML은 보이지만 React가 아직 하이드레이션(hydration — 서버 HTML에 이벤트 처리기를 붙이는 일)을 끝내지 않은 동안. **JS 늦음** = 결국 하이드레이션됨. **JS 없음** = CDN 장애 · 광고 차단기 · 문법 오류로 영영 하이드레이션되지 않음
- 근거 표시: 파일:줄은 이 레포 기준(다른 레포는 경로를 적음). 「코드로 확인」은 node_modules 원본을 읽은 것이고 브라우저로 측정하지는 않았습니다. 「추정」 · 「확인 못 함」은 따로 적습니다

---

## 1. 지금 코드

### 1.1 `useReady` 자체

- `components/behavior/use-ready.ts:8-13` — `useSyncExternalStore(noop, () => true, () => false)`. 서버 그림 · 하이드레이션 첫 렌더는 `false`, 하이드레이션 후 `true`. 이 훅은 **값만** 줍니다. 아무것도 막지 않습니다
- 내보냄: `components/app-common/index.ts:24`(`kriedombu-ui/app` 진입점)
- 패키지 안에서 쓰는 곳(모두 폼 제출과 무관 — 하이드레이션 전 클릭을 받지 않거나 모양을 고르는 데 씀): `input/segment-field.tsx:262` · `choice/FilterDrawer.tsx:89` · `choice/FilterPick.tsx:46` · `table/UndoList.tsx:65` · `table/DataTableView.tsx:176` · `table/LineCard.tsx:215` · `table/EditableTable.tsx:91` · `table/RowMenu.tsx:47` · `nav/Tabs.tsx:44`
- 데모에서 폼 제출 막기에 쓰는 곳은 하나뿐: `app/(kui)/parts/_demos/save-form.tsx:58`

### 1.2 폼 템플릿 `FormFrame`

- `components/input/FormFrame.tsx:14-18` — 받는 것은 `ComponentProps<"form">`의 `onSubmit | onReset | action | method | ref | autoComplete`. **`action`은 이미 받습니다.** React 19 형이라 `string | ((formData: FormData) => void | Promise<void>)`이고, Server Action도 이 형에 들어갑니다
- `FormFrame.tsx:42-52` — `<form noValidate onSubmit action method …>`로 그대로 넘깁니다. 기본 `method`는 넣지 않습니다(HTML 기본은 GET — WHATWG 「The method attribute's missing value default … are both the GET state」). `noValidate`라 하이드레이션 전 제출에서도 브라우저 검사가 돌지 않습니다
- `FormFrame`에는 하이드레이션 전 막기 · 처리 중 상태가 **없습니다**. `docs/규칙.md:251`도 「패키지에 짝 없음」이라고 적습니다
- `components/button/Button.tsx:46-56` — `Button`은 `type` · `form` · `formAction`을 받습니다. `Button.tsx:151-158` — `isPending`인 제출 버튼 앞에 `<button type="submit" disabled hidden />`을 둡니다. react-aria가 처리 중 버튼을 `type="button"`으로 바꿔도 Enter 암묵 제출이 나가지 않게 하는 장치입니다
- `components/behavior/use-save.ts:65` — `busy` ref로 같은 일 안의 두 번째 `run`을 버립니다. `:77`은 `useAttemptKey` 키로 보냅니다. `components/behavior/use-attempt-key.ts:6-9`의 키는 **브라우저에서** 만듭니다(`crypto.randomUUID`). JS가 없으면 키가 없습니다

### 1.3 규칙 원문

- `docs/규칙.md:86`(규칙 10): 「제출 버튼을 미리 막는가 | 늘 누를 수 있게 두고 오류로 알림 | SEED · 제안대로 · 판정 「동의 전 주문하기」 | 제출 버튼에 `isDisabled`를 걸지 않음. 이름 치는 삭제도 누르면 오류(05 50-6). 하이드레이션 전만 막음(`useReady`)」
- `docs/규칙.md:238`(4.4 표): 「저장 폼의 공통 흐름(읽기 · 검사 · 보내기 · 결과) | `useSave({ … })` · `useReady` · `fieldsOf` | `/parts/save-form`」
- `docs/규칙.md:251`(4.4): 「하이드레이션 전 제출은 `useReady`가 `false`인 동안 앱이 막습니다(패키지에 짝 없음 — 05 동작 105)」
- `docs/규칙.md:260`(4.4 하지 않음): 「두 번 누르기를 앱 코드로 따로 막지 않습니다 — `isPending`과 `useAttemptKey`가 함」
- `docs/규칙.md:565`(4.10): 「하이드레이션 전 제출 막기 · 저장 폼 흐름 | `useReady` · `useSave` · `fieldsOf` · `focusFirstError`」
- `docs/유즈케이스.md:2356`(UC-105-01): 「하이드레이션 전에 저장을 클릭함 | 전송 0 · 새로고침 0 · 주소 변화 0. 하이드레이션 후 막힘이 풀린다」 — 테스트는 `tests/parts/save-form.mjs:39`

### 1.4 하이드레이션 전에 제출 버튼을 누르면 — 쓰는 패턴마다

| 패턴 | 어디 | 하이드레이션 전 클릭 · Enter | 근거 |
| --- | --- | --- | --- |
| A. 데모 `save-form`(규칙 4.4대로) | `app/(kui)/parts/_demos/save-form.tsx:121-133` | **아무 일도 없습니다.** 보이는 버튼은 SSR에서 `type="button"`(`:126`)이라 눌러도 제출되지 않습니다. 숨은 꺼진 제출 버튼(`:122`)이 기본 버튼(default button — 「the first submit button in tree order」)라 Enter 암묵 제출도 막힙니다(WHATWG: 「whose default button has activation behavior and is not disabled, must cause … click」). 표시는 `aria-disabled="true"`(`:127`)뿐이고 모양은 그대로입니다(`:51-55` · `:124` `--disabled-opacity: 1`). 스크린 리더는 「사용할 수 없음」을 읽고, 눈으로는 바뀐 것이 없습니다(추정 — 읽는 말은 이번에 측정하지 않음). 하이드레이션되면 풀립니다. **JS 없음이면 폼이 영영 죽고 알림도 없습니다** | `tests/parts/save-form.mjs:39`(UC-105-01) |
| B. `FormFrame` 사용법 코드 예 그대로 | `app/(kui)/parts/_usage/input.ts:57` — `<FormFrame aria-label="배송 정보" onSubmit={save} actions={<Button type="submit">저장</Button>}>` | **브라우저 기본 제출이 나갑니다.** `action`도 `method`도 없으니 **GET으로 지금 주소에** 필드 값을 쿼리로 붙여 새로 엽니다. `onSubmit`(→ `useSave`)는 돌지 않고, 검사(`noValidate`)도 없습니다. 새 페이지는 빈 폼이라 친 값은 사라집니다(그 페이지가 쿼리를 읽지 않으면). 규칙 4.4의 「앱이 막습니다」를 코드 예가 보여 주지 않는 누락 기능입니다 | `FormFrame.tsx:42-52` · HTML 기본 GET(코드로 확인 · 브라우저로 측정하지 않음) |
| B′. 보일러플레이트 어드민의 비밀번호 폼(같은 패턴) | `../fullstack-boilerplate-admin-web/app/(admin)/me/_components/me-view.tsx:141-156`(이름 `current` `:172` · `next` `:179` · `confirm` `:187`) | B와 같이 GET으로 나가면 **비밀번호 셋이 주소에 포함됩니다**(추정 — 코드 읽기 · 측정하지 않음). OWASP: 「sensitive data is passed to parameters in the URL」 → Referer · 웹 로그 · 브라우저 기록 · 캐시에 남고 「Regardless of using encryption」 | 읽기만 하는 레포 — 고치지 않음 |
| C. 예제 페이지 | `examples/form-page.tsx:21` `<form action={PATH}>` · `examples/focus-page.tsx:31` `<form action="/examples/overview-page">` + 제출 버튼 `:41` | 문자열 action이라 JS 없이도 GET으로 옮겨 갑니다(데모가 실제로 저장하지는 않음). 로그인 데모는 `pw`(`:36`)가 GET 주소에 실립니다. 앱이 이 파일을 옮겨 쓰면 그대로 따라갑니다(추정) | — |
| D. 패키지가 폼을 그리는 컴포넌트 | `card/EditableSection.tsx:198-221`(편집 중일 때만 폼) · `overlay/FormDialog.tsx:150-188`(다이얼로그가 열려야 폼) | 폼이 JS 클릭 뒤에만 생기므로 하이드레이션 전 제출이 없습니다 | — |
| E. 검색 필드 | `input/SearchField.tsx:38-40` 「자바스크립트 없이 GET으로 갈 때」 · `:136-147` | **이미 점진적 향상**: `action`을 주면 하이드레이션 전에는 GET으로 가고, 하이드레이션 후 `onSearch`가 있으면 `preventDefault`로 가로챕니다. 이 레포 안의 선례입니다 | — |
| 참고. 실제 웹 앱 | `../ddd/b2b-order/ddd-b2b-order-web/components/account/*.tsx`(제 `useReady` 정의 · `isDisabled={!ready}`) | 하이드레이션 전 버튼을 **흐린 비활성**으로 막습니다 — 패키지 데모의 「모양 그대로」와 다른 패턴 | 읽기만 하는 레포 |

정리: 규칙은 「앱이 막는다」인데, 그 막기를 하는 곳은 데모 하나(A)뿐입니다. 사용법 코드 예(B) · 보일러플레이트(B′) · 예제 페이지(C)는 막지 않고 **GET 기본 제출**로 흘러갑니다. 그래서 지금 레포에는 두 가지 문제가 같이 있습니다. A는 JS 없음에서 폼이 죽고, B는 값을 잃고 비밀번호가 주소에 실릴 수 있습니다.

---

## 2. 레퍼런스

### 2.1 GOV.UK Service Manual — Using progressive enhancement
https://www.gov.uk/service-manual/technology/using-progressive-enhancement
- 「Government services should be functional using only HTML.」 · 「Where possible the JavaScript should enhance HTML and CSS that provides the same core functionality.」
- 「The JavaScript layer is not fault-tolerant.」 실패 이유로 「temporary network errors」 · 「third-party browser extensions like ad blockers」 · 「third-party supplier downtime, such as when using a content delivery network」를 듭니다
- 폼 제출의 세부 지침은 이 페이지에 없습니다(폼은 HTML만으로 되는 서비스의 예로만 나옴)

### 2.2 GOV.UK Design System — Button(두 번 제출)
https://design-system.service.gov.uk/components/button/
- 사용자가 두 번 보낸다는 조사 결과가 있으면 `data-prevent-double-click="true"`로 「ignore the second click」. 막는 시간은 이 페이지에 적혀 있지 않습니다(확인 못 함)
- 「This feature will prevent double clicks for users that have JavaScript enabled」 — JS가 있어야 합니다. 「you should also think about the issue server-side to protect against attacks」
- 「Disabled buttons have poor contrast and can confuse some users, so avoid them if possible.」 — 규칙 10과 같은 방향입니다

### 2.3 React 19 — `<form action>`
https://react.dev/reference/react-dom/components/form
- 함수를 주면 Transition 안에서 돌리고, `useFormStatus`로 처리 중을 알리고, 오류는 가장 가까운 Error Boundary로 보내고, **「Resets the form's uncontrolled fields when the function succeeds」**. 「Returning a validation error instead of throwing also triggers this reset.」 → 4.4 「실패 · 거절은 값은 그대로」와 부딪칩니다
- Server Function을 action으로 주면 「Users can submit that form before JavaScript loads or when JavaScript is disabled. This matches how forms behave when you pass a URL to `action`.」
- 「Because `addToCart` runs in the browser, the component's JavaScript must load before the form can submit.」(브라우저 함수 action은 JS가 있어야 함)
- JS 전 오류 표시는 Client Component의 `<form>` + Server Function + `useActionState` 셋이 다 있어야 합니다. 「If the form is submitted before JavaScript loads, React includes the Server Function's returned error message in the server-rendered response.」

### 2.4 React 19 — `useActionState`
https://react.dev/reference/react/useActionState
- `permalink`: 「If `reducerAction` is a Server Function and the form is submitted before the JavaScript bundle loads, the browser will navigate to the specified permalink URL rather than the current page's URL.」
- 「React queues and executes multiple calls to `dispatchAction` sequentially.」 → 처리 중에 다시 누르면 **두 번째도 돕니다**. 막지 않으므로 두 번 제출 방지는 따로 해야 합니다

### 2.5 React — 하이드레이션 전 제출의 재생(replay)
- PR #26716 「Replay Client Actions After Hydration」(합쳐짐) https://github.com/facebook/react/pull/26716 — 「any early submit events on the page - but only if the action URL is our placeholder `javascript:` URL」을 `document.$$reactFormReplay`에 모아, 하이드레이션 후 차례로 다시 돌립니다
- 이 레포 node_modules로 확인(React DOM 19.2.8):
  - `node_modules/react-dom/cjs/react-dom-server.node.development.js:9920-9922` — 브라우저 함수 action은 SSR에서 `action="javascript:throw new Error('React form unexpectedly submitted.')"`
  - 같은 파일 `:9940-9941` — 인라인 스크립트가 `submit`을 듣다가 action이 그 자리 표시자 주소일 때만 `preventDefault` 뒤 `[form, submitter, FormData]`를 쌓습니다
  - `node_modules/react-dom/cjs/react-dom-client.development.js:24087-24110` · `:24030-24060` — 하이드레이션되면 쌓인 것을 `startHostTransition`으로 action에 전달합니다. **`onSubmit`은 다시 돌지 않습니다**(action만)
  - 정리: **`onSubmit`만 쓰는 폼(지금 이 레포의 패턴)은 재생되지 않습니다.** 브라우저 함수 action 폼은 JS 늦음에서 잃지 않고, JS 없음에서는 `javascript:` 주소가 던져 아무 일도 없습니다(추정 — 측정하지 않음)
- PR #29019 「Support useFormStatus in progressively-enhanced forms」(2024-05-09 합쳐짐 · c334563) https://github.com/facebook/react/pull/29019
  - 「To implement progressive enhancement, pass both a form action *and* a [submit handler]」 · 「The action is used for submissions that happen before hydration」 · 「and the submit handler is used for submissions that happen after.」
  - 하이드레이션 후에는 `onSubmit`에서 `preventDefault` → `startTransition(async () => { requestFormReset(event.target); await action(new FormData(event.target)) })`. 재설정은 「(Optional)」
  - 이 요리법은 「would typically be implemented in your UI component library, not regular application code」 — **디자인 시스템이 맡을 일**이라고 React 쪽이 직접 적었습니다
  - 이 레포 React DOM 19.2.8에 `requestFormReset` · `useFormStatus`가 있습니다(`node_modules/react-dom/cjs/react-dom.production.js:198` · `:207`). 몇 버전에 처음 들어갔는지는 확인 못 함

### 2.6 Next 16 — Server Actions의 점진적 향상(이 레포 node_modules 문서)
- `node_modules/next/dist/docs/app/getting-started/mutating-data.md:132` — 「Server Components support progressive enhancement by default, meaning forms that call Server Actions will be submitted even if JavaScript hasn't loaded yet or is disabled.」
- 같은 파일 `:170` — 「In Client Components, forms invoking Server Actions will queue submissions if JavaScript isn't loaded yet, and will be prioritized for hydration. After hydration, the browser does not refresh on form submission.」
- `node_modules/next/dist/docs/app/guides/forms.md:276-345` — 처리 중은 `useActionState`의 `pending` 또는 `useFormStatus`. 본보기는 `disabled={pending}`(규칙 4의 「흐리지 않음」과 다른 패턴)
- 코드 대조(`node_modules/next/dist/compiled/react-server-dom-webpack/cjs/react-server-dom-webpack-client.node.development.js:866-897` `defaultEncodeFormAction` · `:1107-1137` · `:5685-5687`): SSR에서는 클라이언트 컴포넌트가 import한 Server Action도 `$$FORM_ACTION`을 받습니다. 그래서 `method="POST" encType="multipart/form-data"`와 숨은 `$ACTION_ID_…` 필드가 있는 **진짜 POST 폼**으로 그려집니다. 그러면 위 재생 스크립트는 이 폼을 가로채지 않습니다(`javascript:` 주소가 아니므로). 결국 하이드레이션 전에는 브라우저 POST가 나간다고 읽힙니다. 문서 `:170`의 「queue」와 맞지 않습니다 — **확인 못 함**(브라우저로 측정하지 않음 · turbopack 버전은 읽지 않음)

### 2.7 react-aria-components `Form`
https://react-aria.adobe.com/Form
- 「When using React 19, use the `action` prop to handle form submission.」 · 「In React 18 or earlier, use the `onSubmit` event instead.」
- 「When `validationBehavior="aria"`, form submission will not be prevented」
- 점진적 향상 · JS 전 제출 · 두 번 제출 이야기는 이 페이지에 없습니다

### 2.8 React Router(Remix) — 점진적 향상 · 겹친 제출
- https://reactrouter.com/explanation/progressive-enhancement — 「everybody uses the websites without JavaScript before it finishes loading」 · 「Whether JavaScript has loaded or not doesn't matter, this button will add the product to the cart.」 · 「When JavaScript loads, React Router will intercept the form submission and handle it client side.」 · 「It's not about building it two different ways」
- https://v2.remix.run/docs/discussion/concurrency/ — 브라우저는 「disregards the first submission, processing only the latest one」. Remix도 같은 식으로 앞 요청을 취소하고 마지막 제출만 기다립니다. 다만 취소는 **응답을 버리는 것일 뿐**입니다. 서버에 이미 닿은 첫 요청까지 무르지는 못합니다(추정 — 일반 HTTP 동작) → 서버 쪽 멱등(같은 요청을 여러 번 받아도 한 번 받은 것과 같게 처리)이 여전히 필요합니다(GOV.UK 2.2와 같은 결론)

### 2.9 OWASP — 주소의 민감 정보
https://community.owasp.org/vulnerabilities/Information_exposure_through_query_strings_in_url — 「sensitive data is passed to parameters in the URL」 · 「usernames, passwords, tokens」 · Referer · 웹 로그 · 브라우저 기록 · 캐시 · 「Regardless of using encryption」

---

## 3. 선택지 비교

| 칸 | (가) 지금처럼 하이드레이션 전 막기 | (나) 앱이 action을 주면 막지 않음(기본 제출) · 붙으면 가로채 두 번 제출 방지 | (다-1) 브라우저 함수 action + React 재생 | (다-2) (가)를 패키지 안으로(막기는 그대로 · 앱이 할 일만 제거) |
| --- | --- | --- | --- | --- |
| 한 줄 | `useReady`로 앱이 버튼을 `type="button"` + 숨은 꺼진 제출 버튼 | React PR #29019 요리법. `FormFrame`이 `action`(Server Action 또는 서버 주소)과 `onSubmit`(→ `useSave`)을 같이 받음 | `useSave`를 브라우저 함수로 감싸 `action`에 줌. 하이드레이션 전 제출은 React가 쌓았다가 다시 돌림 | `FormFrame`이 하이드레이션 전 숨은 꺼진 기본 버튼을 두고, 안의 `Button type="submit"`은 컨텍스트로 하이드레이션 전 `type="button"` |
| JS 없음 | 제출 안 됨 · 알림 없음(폼이 죽음) | **된다** — 브라우저 POST → 서버가 처리 → 다시 그림(PRG — 처리 뒤 다른 주소로 보내는 패턴은 앱이 맡음) | 제출 안 됨(`javascript:` 주소가 던짐 — 추정) | (가)와 같음 |
| JS 늦음 | 클릭을 버림 — 하이드레이션 후 다시 눌러야 함 | 기본 제출이 나감(페이지를 새로 엶). 하이드레이션 후 흐름과 결과 모양이 다름(토스트 대신 서버가 그린 결과) | **잃지 않음** — 하이드레이션 후 action으로 다시 돎. 검사는 action 안에서 | (가)와 같음 |
| JS 하이드레이션됨 | `useSave` 흐름 | 같음(`onSubmit`이 `preventDefault` → `useSave`) | action 흐름. 성공이든 실패든 던지지 않으면 **비조절 필드를 비움**(React 문서) | (가)와 같음 |
| 두 번 제출 방지 | 하이드레이션 후: `busy`(`use-save.ts:65`) · `isPending` 숨은 버튼(`Button.tsx:151-158`) · 같은 키(`useAttemptKey`). 하이드레이션 전: 보내지 않으니 문제 없음 | 하이드레이션 후: (가)와 같음. **하이드레이션 전 · JS 없음**: 브라우저는 앞 요청을 버리지만 서버엔 닿을 수 있음 → 서버가 그린 숨은 시도 키(`<input type="hidden">`)로 서버 멱등 필요 — **앱 · 서버 비용**. GOV.UK식 JS 막기는 JS 없음에 듣지 않음 | 쌓인 제출이 여러 개면 차례로 모두 돎(`useActionState` 「queues … sequentially」) → action 안에서 `busy` · 같은 키로 걸러야 함 | (가)와 같음 |
| 패키지가 바꿀 곳 | 없음(문서 누락 기능만: `_usage/input.ts:57` 코드 예가 막기를 보이지 않음) | `components/input/FormFrame.tsx`(action이 있으면 `onSubmit`이 `preventDefault` 뒤 `startTransition` — PR #29019 요리법 · 재설정은 하지 않음) · `components/button/Button.tsx`(제출 버튼이 `useFormStatus().pending`도 처리 중으로 — 선택) · `components/behavior/use-save.ts`(FormData를 받는 길 · 서버가 준 시도 키를 읽는 길 — 선택) · `docs/규칙.md` 규칙 10 · 4.4 · 4.10 · `app/(kui)/parts/_usage/input.ts` · `behavior.ts` · `README` · 매니페스트 · 테스트(`tests/parts/save-form.mjs` · form-frame) | `use-save.ts`(action용 래퍼) · `FormFrame` 문서 · 4.4의 「값은 그대로」를 지키려면 조절 필드나 `useActionState`로 값을 되돌려야 함 — 넓음 | `FormFrame.tsx`(컨텍스트 · 숨은 버튼) · `Button.tsx`(컨텍스트를 읽어 하이드레이션 전 `type`) · 데모 `save-form.tsx`의 직접 막기 제거 · 규칙 4.4 「앱이 막습니다」→「템플릿이 막습니다」 |
| 앱이 할 일 | 폼마다 `useReady` + 버튼 두 개 손질(지금 데모 패턴). 빠뜨리면 B · B′처럼 GET 기본 제출 | 서버 처리(Server Action 또는 POST 받는 주소) · JS 없는 결과 화면(`useActionState` + `permalink` 또는 다시 그림) · 서버 멱등 키 · 민감 필드 폼은 POST | action 함수를 씀 · 실패 시 값 지키기 | 없음 |
| 이 레포 제약과 충돌 | 없음 | **데모가 보여 줄 수 없음**: CLAUDE.md 「Server Actions · Next 데이터 캐시를 쓰지 않는다」 · 「HTTP 목 API … 뺐다(결정 97)」 → 데모에 받는 쪽이 없음. 테스트는 Playwright `page.route`로 하이드레이션 전 POST가 action 주소로 나가는지만 가로채 검사할 수 있음(추정 — 테스트 도구 쪽이라 앱 코드는 아님) | 제약과는 맞음(서버 없음) — 대신 4.4 「값은 그대로」와 부딪침 | 없음 |
| 깨지는 공개 API | 없음 | **없음** — `FormFrame`은 이미 `action` · `method`를 받음(`FormFrame.tsx:17`). action이 있을 때 `onSubmit`이 뒤에서 가로채는 것은 동작 더함(마이너 버전). `useReady`는 그대로 내보냄 | 없음(더함) | 형은 그대로. 다만 지금 action 없이 GET 기본 제출에 기대는 앱이 있으면 동작이 바뀜(0.x 마이너 버전 · 쓰는 곳 0으로 추정 — 보일러플레이트 B′는 오히려 고쳐짐) |

---

## 4. 권고 — (나) + (다-2)를 한 규칙으로

**권고: 「앱이 `action`을 주면 패키지는 막지 않고 브라우저 기본 제출에 맡기고, 붙으면 `onSubmit`이 가로채 `useSave` 흐름(두 번 제출 방지 포함)으로 간다. `action`이 없으면 하이드레이션 전 막기를 `FormFrame`이 스스로 한다.」**

이유

1. GOV.UK의 「functional using only HTML」 · 「not fault-tolerant」(2.1)를 지키는 길은 (나)뿐입니다. React도 이 요리법(action + onSubmit)을 「UI component library」가 맡을 일이라고 적었습니다(2.5 PR #29019). `FormFrame`은 이미 `action`을 받으므로 공개 API가 깨지지 않습니다(`FormFrame.tsx:17`). `SearchField`가 같은 패턴을 이미 씁니다(`SearchField.tsx:38-40` · `:136-147`)
2. 두 번 제출: 하이드레이션 후에는 지금 장치(`busy` · `isPending` 숨은 버튼 · `useAttemptKey`)가 그대로 일합니다. 하이드레이션 전 · JS 없음의 두 번 제출은 GOV.UK(2.2)와 Remix(2.8) 모두 결국 서버 문제라고 봅니다. 그러니 「서버 멱등 키는 앱 · 서버가 맡음」으로 규칙에 적는 것이 맞습니다. JS 막기(`data-prevent-double-click`)는 JS 없음에 듣지 않습니다
3. action이 없는 폼은 서버가 받을 곳이 없으니 기본 제출이 해만 됩니다(1.4 B · B′ — 값 잃음 · 비밀번호가 주소에 포함됨). 이 막기는 앱마다 직접 하게 두지 말고 템플릿이 맡습니다(다-2). 그러면 규칙 4.4 「앱이 막습니다(패키지에 짝 없음)」의 누락 기능이 닫힙니다
4. (다-1) 브라우저 함수 action + 재생은 JS 늦음만 고칩니다. JS 없음은 그대로 죽습니다. 거기에 성공 · 실패 모두 필드를 비워(2.3) 4.4 「값은 그대로」와 부딪칩니다 → 권하지 않습니다
5. 데모 제약(Server Actions · 목 API 없음)은 패키지 동작을 바꾸지 않습니다. 데모가 못 하는 것은 「끝까지 저장되는 모습」뿐입니다. 하이드레이션 전 제출이 action 주소로 POST로 나가는지는 테스트 도구 가로채기로 검사할 수 있습니다(추정)

같이 볼 것(이번 판정과 따로 · 고치지 않음)
- `app/(kui)/parts/_usage/input.ts:57` `FormFrame` 코드 예는 막기도 action도 없어 B 패턴을 가르칩니다
- `examples/focus-page.tsx:31-41` 로그인 데모가 GET으로 `pw`를 주소에 포함합니다 — 앱이 옮겨 쓰면 OWASP 2.9에 걸림(추정)
- `../fullstack-boilerplate-admin-web/app/(admin)/me/_components/me-view.tsx:141-187` 비밀번호 폼이 B′ 패턴(읽기만 하는 레포 — 보일러플레이트 역반영이 맡을 일)

사람이 판정할 것
- (나)를 둘지(권고) · (가) 유지 · (다-2)만 할지
- action이 있을 때 `FormFrame`이 필드를 비울지(`requestFormReset`) — 권고는 비우지 않음(4.4 「값은 그대로」)
- JS 없는 제출의 서버 멱등 키를 규칙에 「앱 · 서버가 맡음」으로 적을지
- 제출 버튼이 `useFormStatus().pending`을 스스로 읽을지(앱이 `isPending`을 안 전달해도 처리 중)

## 5. 확인 못 함 · 추정

- 확인 못 함: Next 문서 「Client Components … will queue submissions」(mutating-data.md:170)와 SSR 코드(진짜 POST 폼)가 어긋남 — 브라우저로 하이드레이션 전 제출을 검사하지 않았습니다. turbopack 버전 RSC 클라이언트도 읽지 않았습니다
- 확인 못 함: GOV.UK `data-prevent-double-click`의 막는 시간(페이지에 없음) · `requestFormReset` · `useFormStatus`의 startTransition 지원이 몇 버전부터인지(19.2.8에 있음은 확인)
- 추정: 1.4 B · B′ · C의 GET 기본 제출 결과(코드 · HTML 명세로 읽음 · 측정하지 않음) · A에서 스크린 리더가 읽는 말 · (다-1)의 JS 없음 동작 · Remix 취소가 서버에 닿은 요청을 무르지 않음 · (나)의 테스트를 `page.route`로 검사할 수 있음
- 이번 범위 밖: D18의 패키지 번들 크기 예산 · 오류 경계 확인
