// 예제 페이지 · 가운데 한 페이지 템플릿 FocusPage — 셸 밖에서 한 가지 일만 하는 화면(로그인 · split). 셸은 PlainFrame(plain-frame.tsx)
// split: 부모 760부터 소개 영역과 반반, 아래는 위아래. 한 열은 최대 400(--kui-focus-max) — 너비를 직접 정하지 않는다
// 패널 · 페이지 제목(h1 — 패널 안 맨 위)은 템플릿이 그린다(header). 앱은 패널 안 폼만 · 로고 행은 top · 실패 얼럿은 notice(패널 밖 위) · 패널 밑 링크는 bottom(패널 밖 아래)
import {
  Button,
  Checkbox,
  Field,
  FocusPage,
  PasswordField,
  Prose,
  Stack,
  TextLink,
} from "kriedombu-ui"

export default function LoginPage() {
  return (
    <FocusPage
      layout="split"
      header={{ title: "로그인", description: "관리자 계정으로 들어갑니다." }}
      bottom={<TextLink href="/examples/list-page">처음 화면으로</TextLink>}
      aside={{
        label: "자재몰 관리 소개",
        children: (
          <Prose>
            <p>
              자재몰 관리에서 주문 승인 · 출고 · 정산을 한곳에서 처리합니다.
            </p>
          </Prose>
        ),
      }}
    >
      {/* 값을 보내는 폼은 POST — GET이면 비밀번호가 주소 · 기록 · 리퍼러에 남는다(컴포지션 린트 no-implicit-get). action은 앱의 로그인 처리 주소 */}
      <form aria-label="로그인" action="/examples/overview-page" method="post">
        <Stack>
          <Field label="아이디" name="id" autoComplete="username" isRequired />
          <PasswordField
            label="비밀번호"
            name="pw"
            autoComplete="current-password"
            isRequired
          />
          <Checkbox name="keep">로그인 상태 유지</Checkbox>
          <Button type="submit" fullWidth>
            로그인
          </Button>
        </Stack>
      </form>
    </FocusPage>
  )
}
