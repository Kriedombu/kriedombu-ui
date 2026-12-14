"use client"
import { Panel, Row, TextLink } from "kriedombu-ui"

export default function Preview() {
  return (
    <Panel
      title="문서 공유"
      headingLevel={3}
      description={
        <>
          공유 범위는 <TextLink href="/settings/share">공유 설정</TextLink>에서
          바꿀 수 있습니다.
        </>
      }
    >
      <Row gap="card">
        <TextLink href="/docs/share" isStandalone>
          공유 안내 보기
        </TextLink>
        <TextLink href="https://example.com/help" isExternal isStandalone>
          도움말 센터
        </TextLink>
      </Row>
    </Panel>
  )
}
