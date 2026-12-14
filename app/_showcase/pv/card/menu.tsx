"use client"
import { Ellipsis } from "lucide-react"
import { IconButton, List, ListRow, Menu, Panel } from "kriedombu-ui"

export default function Preview() {
  return (
    <Panel
      title="프로젝트 문서"
      actions={
        <Menu
          defaultOpen
          trigger={
            <IconButton label="문서 메뉴" icon={<Ellipsis />} variant="ghost" />
          }
          label="문서 메뉴"
          sections={[
            {
              id: "edit",
              items: [
                { id: "rename", label: "이름 변경" },
                { id: "copy", label: "복제" },
              ],
            },
            {
              id: "danger",
              items: [{ id: "delete", label: "삭제", tone: "danger" }],
            },
          ]}
        />
      }
    >
      <List label="프로젝트 문서">
        <ListRow title="3분기 보고서" meta="12월 10일" />
        <ListRow title="팀 회의록" meta="12월 9일" />
      </List>
    </Panel>
  )
}
