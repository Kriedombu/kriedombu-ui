"use client"
import {
  Button,
  Container,
  DetailList,
  Panel,
  Row,
  SectionHead,
  Stack,
} from "kriedombu-ui"

export const frame = "scene"

export default function Preview() {
  return (
    <Container size="text">
      <Stack gap="section">
        <SectionHead
          title="새 공지"
          description="팀원 모두에게 보내는 공지입니다."
        />
        <Stack gap="card">
          <Panel title="받는 사람" headingLevel={3}>
            <DetailList
              items={[
                { label: "팀", value: "기획팀 · 디자인팀" },
                { label: "인원", value: "14명" },
              ]}
            />
          </Panel>
          <Panel
            title="내용"
            headingLevel={3}
            description="12월 20일 밤 10시부터 30분간 문서 저장소를 점검합니다. 점검 중에는 문서를 열 수 없습니다."
          />
        </Stack>
        <Row justify="end">
          <Button variant="outline">임시 저장</Button>
          <Button>보내기</Button>
        </Row>
      </Stack>
    </Container>
  )
}
