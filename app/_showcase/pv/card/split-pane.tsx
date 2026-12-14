"use client"
import {
  BulletList,
  DetailList,
  DocumentPage,
  Panel,
  SplitPane,
} from "kriedombu-ui"

export const frame = "scene"

export default function Preview() {
  return (
    <DocumentPage
      bar={{
        back: { href: "/docs", label: "문서 목록" },
        title: "2027년 운영 계획",
        pager: {
          total: 12,
          value: 3,
          prevHref: "/docs/2",
          nextHref: "/docs/4",
        },
      }}
    >
      <SplitPane label="문서와 검토 영역 너비" defaultRatio={0.6}>
        <Panel
          title="운영 계획"
          headingLevel={2}
          description="상반기에 할 일을 세 가지로 나눴습니다."
        >
          <BulletList
            items={[
              "문서 저장소를 새 서버로 옮깁니다.",
              "검토 절차를 두 단계로 줄입니다.",
              "분기마다 사용 현황을 공유합니다.",
            ]}
          />
        </Panel>
        <Panel title="검토" headingLevel={2}>
          <DetailList
            items={[
              { label: "담당", value: "김하린" },
              { label: "기한", value: "12월 20일" },
              { label: "상태", value: "검토 중" },
            ]}
          />
        </Panel>
      </SplitPane>
    </DocumentPage>
  )
}
