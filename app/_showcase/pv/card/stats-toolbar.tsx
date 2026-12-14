"use client"
import {
  ButtonLink,
  FilterPick,
  Panel,
  Row,
  Stack,
  StatusTabs,
  Tag,
} from "kriedombu-ui"

export default function Preview() {
  return (
    <Panel title="방문자 통계">
      <Stack gap="item">
        <Row gap="tight">
          <StatusTabs
            label="집계 단위"
            items={[
              { label: "일", href: "?unit=day", isCurrent: true },
              { label: "주", href: "?unit=week" },
              { label: "월", href: "?unit=month" },
            ]}
          />
          <FilterPick
            label="기간"
            clearable={false}
            options={[
              { value: "7", label: "최근 7일" },
              { value: "30", label: "최근 30일" },
              { value: "custom", label: "직접 입력" },
            ]}
            defaultValue="7"
          />
        </Row>
        <Row justify="between">
          <Tag>12.08 - 12.14</Tag>
          <ButtonLink
            variant="outline"
            href="?csv=1"
            download="방문자-일-7.csv"
          >
            CSV 내려받기
          </ButtonLink>
        </Row>
      </Stack>
    </Panel>
  )
}
