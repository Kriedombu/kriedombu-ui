"use client"
import { Globe, Users } from "lucide-react"
import { ChoiceCard } from "kriedombu-ui"

export default function Preview() {
  return (
    <ChoiceCard
      label="공개 범위"
      columns={1}
      defaultValue="team"
      options={[
        {
          value: "team",
          title: "팀만",
          description: "프로젝트 팀원만 볼 수 있습니다",
          icon: <Users />,
        },
        {
          value: "all",
          title: "전체 공개",
          description: "회사 안 누구나 볼 수 있습니다",
          icon: <Globe />,
        },
      ]}
    />
  )
}
