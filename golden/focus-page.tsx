// 예제 페이지 · 가운데 한 장 템플릿 FocusPage(D10 ⑤) — 셸 밖에서 한 가지 일만 하는 화면(로그인 · split). 셸은 PlainFrame(plain-frame.tsx)
// split: 부모 760부터 소개 칸과 반반, 아래는 위아래. 한 열은 최대 400(--kui-focus-max) — 너비를 손으로 정하지 않는다
// 판 · 페이지 제목(h1 — 판 안 맨 위)은 템플릿이 그린다(header — 결정 162 G15). 앱은 판 안 폼만 · 로고 줄은 top · 실패 알림은 notice(판 밖 위)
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
      {/* 값을 보내는 폼은 POST — GET이면 비밀번호가 주소 · 기록 · 리퍼러에 남는다(결함 F18 · 컴포지션 린트 no-implicit-get). action은 앱의 로그인 처리 주소 */}
      <form aria-label="로그인" action="/golden/overview-page" method="post">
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
          <TextLink href="/golden/list-page">처음 화면으로</TextLink>
        </Stack>
      </form>
    </FocusPage>
  )
}
