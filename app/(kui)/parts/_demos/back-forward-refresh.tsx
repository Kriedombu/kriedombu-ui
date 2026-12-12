// 103 데모 — 서버 컴포넌트. 서버가 그린 번호가 바뀌면 서버에서 새로 받은 것이다(router.refresh · 이동)
import { BackForwardClient } from "./_back-forward"
import { Section } from "./_section"
import { TestOut } from "./_test-out"

let served = 0
/** 서버가 이 데모를 그린 차례 */
const nextServed = () => ++served

export default function BackForwardRefreshDemo() {
  const n = nextServed()
  return (
    <Section id="bfr" title="뒤로 · 앞으로로 돌아오면 서버에서 다시 받음">
      <p>
        서버가 그린 번호{" "}
        {/* 서버 프로세스의 세기 — 스크린샷 비교는 이 글을 가리고 찍는다(data-visual-mask · scripts/lib/visual.mjs) */}
        <TestOut data-testid="served" data-visual-mask="">
          {n}
        </TestOut>
      </p>
      <BackForwardClient />
    </Section>
  )
}
