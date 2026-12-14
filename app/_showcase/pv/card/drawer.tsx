"use client"
import {
  Button,
  CheckboxGroup,
  Drawer,
  List,
  ListRow,
  Panel,
  RadioGroup,
  Row,
  Stack,
  StatusBadge,
} from "kriedombu-ui"

export const frame = "scene"

export default function Preview() {
  return (
    <Stack gap="card">
      <Panel
        title="프로젝트 문서"
        actions={
          <Drawer
            defaultOpen
            trigger={<Button variant="outline">필터</Button>}
            title="필터"
            placement="right"
            count={2}
            footer={
              <>
                <Button variant="outline">초기화</Button>
                <Button slot="close">결과 12건 보기</Button>
              </>
            }
          >
            <Stack gap="section">
              <CheckboxGroup
                label="상태"
                name="status"
                options={[
                  { value: "draft", label: "작성 중" },
                  { value: "review", label: "검토 중" },
                  { value: "done", label: "완료" },
                ]}
                defaultValue={["draft", "review"]}
              />
              <RadioGroup
                label="수정한 날"
                name="updated"
                options={[
                  { value: "week", label: "최근 7일" },
                  { value: "month", label: "최근 30일" },
                  { value: "all", label: "전체" },
                ]}
                defaultValue="month"
              />
            </Stack>
          </Drawer>
        }
      >
        <List label="프로젝트 문서">
          <ListRow
            title="3분기 보고서"
            meta="12월 10일"
            badge={<StatusBadge tone="info">검토 중</StatusBadge>}
          />
          <ListRow
            title="팀 회의록"
            meta="12월 9일"
            badge={<StatusBadge>작성 중</StatusBadge>}
          />
          <ListRow
            title="연간 계획"
            meta="12월 2일"
            badge={<StatusBadge tone="success">완료</StatusBadge>}
          />
          <ListRow
            title="예산 정리"
            meta="11월 28일"
            badge={<StatusBadge tone="info">검토 중</StatusBadge>}
          />
        </List>
      </Panel>
      <Row justify="end">
        <Button variant="outline">더 보기</Button>
      </Row>
    </Stack>
  )
}
