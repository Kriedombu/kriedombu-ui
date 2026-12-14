"use client"
import { BulletList, NumberList, Row } from "kriedombu-ui"

export default function Preview() {
  return (
    <Row gap="section" align="start" isWrap={false}>
      <BulletList items={["무제한 프로젝트", "팀원 초대", "보고서 내보내기"]} />
      <NumberList items={["초대 메일 열기", "비밀번호 정하기", "팀에 참여"]} />
    </Row>
  )
}
