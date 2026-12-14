"use client"
import { DetailList, EditableSection, Field } from "kriedombu-ui"

export default function Preview() {
  return (
    <EditableSection
      id="team"
      title="팀 정보"
      description="팀 페이지와 알림에 보이는 이름입니다."
      isEditing
      view={<DetailList items={[{ label: "팀 이름", value: "플랫폼팀" }]} />}
      form={<Field label="팀 이름" name="team" defaultValue="플랫폼팀" />}
      onSubmit={async () => ({ ok: true })}
    />
  )
}
