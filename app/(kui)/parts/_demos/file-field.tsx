"use client"

import { useState } from "react"
import { Button, FileField } from "kriedombu-ui"
import { focusFirstError } from "kriedombu-ui/app"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const RULE = {
  accept: ".jpg,.jpeg,.png,application/pdf,.pdf",
  acceptLabel: "JPG · PNG · PDF",
  maxSize: 2 * 1024 * 1024,
}

export default function FileFieldDemo() {
  const [log, setLog] = useState<string[]>([])
  const [sent, setSent] = useState<string[]>([])
  const [error, setError] = useState("")
  return (
    <>
      <Section id="basic" title="점선 영역(브라우저 검증 폼)">
        <form
          className="demo-col"
          style={{ maxWidth: 448 }}
          data-testid="form"
          onSubmit={(e) => {
            e.preventDefault()
            setSent((s) => [
              ...s,
              new FormData(e.currentTarget)
                .getAll("cert")
                .map((f) => (f instanceof File ? `${f.name}:${f.size}` : f))
                .join(","),
            ])
          }}
        >
          <FileField
            data-testid="a"
            label="사업자등록증"
            name="cert"
            isRequired
            description="JPG · PNG · PDF · 2MB까지"
            onFilesChange={(f) =>
              setLog((l) => [...l, `[${f.map((x) => x.name).join(",")}]`])
            }
            {...RULE}
          />
          <div className="demo-row">
            <Button type="submit" data-testid="save">
              저장
            </Button>
            <Button type="reset" variant="outline" data-testid="reset">
              초기화
            </Button>
          </div>
        </form>
        <TestOut data-testid="log">{log.join("")}</TestOut>
        <TestOut data-testid="sent">{sent.join("|")}</TestOut>
      </Section>
      <Section id="novalidate" title="noValidate 폼 · 여럿">
        <form
          noValidate
          className="demo-col"
          style={{ maxWidth: 448 }}
          onSubmit={(e) => {
            e.preventDefault()
            const form = e.currentTarget
            const files = new FormData(form)
              .getAll("many")
              .filter((f) => f instanceof File && f.size > 0)
            setError(files.length ? "" : "파일을 선택해 주십시오")
            requestAnimationFrame(() => focusFirstError(form))
          }}
        >
          <FileField
            data-testid="many"
            label="작품 파일"
            name="many"
            multiple
            isRequired
            errorMessage={error || undefined}
            description="여럿을 선택할 수 있습니다."
            {...RULE}
          />
          <div>
            <Button type="submit" data-testid="many-save">
              저장
            </Button>
          </div>
        </form>
      </Section>
      <Section id="states" title="상태">
        <form className="demo-col" style={{ maxWidth: 448 }} noValidate>
          <FileField data-testid="s-plain" label="빈 필드" />
          <FileField
            data-testid="s-current"
            label="이미 업로드한 파일"
            name="current"
            isRequired
            current={{ name: "사업자등록증_나란상사_2026.pdf", size: 1240000 }}
          />
          <FileField
            data-testid="s-invalid"
            label="오류"
            errorMessage="담당자가 다시 올려 달라고 했습니다."
            description="도움말입니다."
          />
          <FileField
            data-testid="s-warning"
            label="주의"
            warningMessage="흐리게 찍힌 사진일 수 있습니다."
          />
          <FileField
            data-testid="s-disabled"
            label="비활성"
            isDisabled
            description="쓸 수 없습니다."
          />
          <FileField
            data-testid="s-disabled-invalid"
            label="비활성과 오류"
            isDisabled
            errorMessage="오류 글입니다."
          />
          <FileField data-testid="s-pending" label="저장 중" isPending />
          <FileField
            data-testid="s-nodrop"
            label="끌어다 놓기 없음"
            acceptsDrop={false}
          />
          <FileField data-testid="aria" aria-label="라벨 없는 파일" />
        </form>
      </Section>
      <Section id="long" title="긴 글">
        <div style={{ maxWidth: 328 }}>
          <FileField data-testid="long" label={KO60} description={EN60} />
        </div>
      </Section>
      <Section id="early" title="하이드레이션 전에 선택한 파일">
        <FileField data-testid="early" label="파일" name="early" />
      </Section>
    </>
  )
}
