import type { Metadata } from "next"

import { FileField } from "@/components/kit/file-field"

import { FileFormDemo } from "../_parts/file-demos"
import { KitPage, KitSection } from "../_parts/kit-page"

export const metadata: Metadata = { title: "파일 선택 칸 — 부품 견본" }

// 견본 — 파일 선택 칸(backlog 23 · B10). 고르기 전 · 고른 뒤(이미 올린 파일) · 오류를 한 화면에 — 접근성 게이트가 셋을 같이 잰다
const MB = 1024 * 1024

export default function FileFieldSamplePage() {
  return (
    <KitPage
      title="파일 선택 칸"
      lead="점선 칸 어디를 눌러도 파일 선택. 진짜 파일 입력은 칸 안에 감춰 폼과 함께 간다. 형식 · 크기는 선택하는 즉시, 필수는 보낼 때 칸 아래 한국어로 알린다."
      source="backlog 23 · B10"
    >
      <KitSection
        title="세 상태"
        note="선택 전 · 선택 후(수정 화면의 이미 업로드한 파일 — current) · 오류(밖에서 준 오류 — errorMessage)."
      >
        <div className="grid gap-8 lg:grid-cols-3">
          <FileField
            name="empty"
            label="첨부 파일"
            isRequired
            accept=".pdf,.jpg,.jpeg,.png"
            acceptLabel="PDF · JPG · PNG"
            maxSize={10 * MB}
            description="PDF · JPG · PNG, 10MB까지"
          />
          <FileField
            name="current"
            label="첨부 파일"
            isRequired
            accept=".pdf"
            acceptLabel="PDF"
            current={{ name: "안내문.pdf", size: 1_240_000 }}
            description="새로 선택하지 않으면 이 파일을 그대로 둔다"
          />
          <FileField
            name="error"
            label="첨부 파일"
            isRequired
            accept=".pdf"
            acceptLabel="PDF"
            maxSize={10 * MB}
            current={{ name: "발표 자료.pdf", size: 14_900_000 }}
            errorMessage="10MB보다 큰 파일은 업로드할 수 없어요 — 「발표 자료.pdf」 14MB"
            description="PDF, 10MB까지"
          />
        </div>
      </KitSection>

      <KitSection
        title="폼에서"
        note="비운 채 보내면 칸 아래 「파일을 선택해 주세요」. 형식 · 크기를 어긴 파일을 선택하면 바로 오류가 뜨고 보내지지 않는다."
      >
        <FileFormDemo />
      </KitSection>
    </KitPage>
  )
}
