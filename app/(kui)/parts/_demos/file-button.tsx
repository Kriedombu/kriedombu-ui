"use client"

import { useRef, useState } from "react"
import { Button, FileButton, FileList, type FileItem } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

export default function FileButtonDemo() {
  const [log, setLog] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState("")
  const [retries, setRetries] = useState(0)
  const [names, setNames] = useState(["하나.pdf", "둘.pdf", "셋.pdf"])
  const [status, setStatus] = useState<FileItem["status"]>("uploading")
  const upload = useRef<HTMLButtonElement>(null)
  const items: FileItem[] = [
    {
      id: "p0",
      name: "견적서.pdf",
      status: "uploading",
      progress: 0,
      actions: { onCancel: () => {} },
    },
    {
      id: "p42",
      name: "상업송장.pdf",
      status: "uploading",
      progress: 42,
      actions: { onCancel: () => {} },
    },
    {
      id: "p100",
      name: "원산지증명.pdf",
      status: "uploading",
      progress: 100,
      actions: { onCancel: () => {} },
    },
    {
      id: "any",
      name: "크기를 모르는 파일.zip",
      status: "uploading",
      actions: { onCancel: () => {} },
    },
    {
      id: "done",
      name: "포장명세서.pdf",
      status: "done",
      meta: "1.2MB · 4페이지",
      actions: { onPreview: () => {}, onReplace: () => {} },
    },
    {
      id: "rejected",
      name: "사진.heic",
      status: "error",
      error: "PDF 파일만 첨부할 수 있습니다.",
      actions: { onRemove: () => {} },
    },
    {
      id: "failed",
      name: "계획서.pdf",
      status: "error",
      error: "연결이 끊겨 업로드하지 못했습니다.",
      actions: {
        onRetry: () => {
          setRetries((n) => n + 1)
          return new Promise((r) => setTimeout(r, 900))
        },
      },
    },
    { id: "idle", name: "대기 중인 파일.pdf", status: "idle", meta: "120KB" },
  ]
  return (
    <>
      <Section id="button" title="버튼 + 옆 글">
        <FileButton
          data-testid="csv"
          label="상품 일괄 등록"
          buttonLabel="CSV 파일 업로드"
          variant="primary"
          accept=".csv,text/csv"
          acceptLabel="CSV"
          maxSize={1024 * 1024}
          description="CSV · 1MB까지"
          isPending={busy}
          resultText={result}
          onFilesChange={(f) => {
            setLog((l) => [...l, f.map((x) => x.name).join(",")])
            setResult("")
            setBusy(true)
            setTimeout(() => {
              setBusy(false)
              setResult("3줄을 읽었습니다")
            }, 2000)
          }}
        />
        <TestOut data-testid="log">{log.join("|")}</TestOut>
      </Section>
      <Section id="states" title="상태">
        <div className="demo-col">
          <FileButton data-testid="plain" label="증빙" isRequired />
          <FileButton
            data-testid="error"
            label="오류"
            errorMessage="파일을 선택해 주십시오"
          />
          <FileButton
            data-testid="disabled"
            label="비활성"
            isDisabled
            description="쓸 수 없습니다."
          />
          <FileButton
            data-testid="disabled-error"
            label="비활성과 오류"
            isDisabled
            errorMessage="오류 글입니다."
          />
          <FileButton
            data-testid="pending-error"
            label="처리 중과 오류"
            isPending
            pendingText="올리는 중"
            errorMessage="오류 글입니다."
          />
          <FileButton data-testid="many" label="여럿" multiple accept=".pdf" />
          <FileButton data-testid="aria" aria-label="이름표 없는 파일" />
        </div>
      </Section>
      <Section id="list" title="파일 목록 — 모든 상태">
        <div style={{ maxWidth: 448 }}>
          <FileList data-testid="list" items={items} />
        </div>
        <TestOut data-testid="retries">{retries}</TestOut>
      </Section>
      <Section id="remove" title="삭제한 뒤 포커스">
        <div style={{ maxWidth: 448 }} className="demo-col">
          <Button
            ref={upload}
            variant="outline"
            data-testid="upload"
            onPress={() => setNames(["하나.pdf", "둘.pdf", "셋.pdf"])}
          >
            파일 선택
          </Button>
          <FileList
            data-testid="removable"
            aria-label="삭제하는 목록"
            fallbackRef={upload}
            items={names.map((name) => ({
              id: name,
              name,
              status: "idle",
              meta: "1KB",
              actions: {
                onRemove: () => setNames((x) => x.filter((y) => y !== name)),
              },
            }))}
          />
        </div>
      </Section>
      <Section id="spoken" title="완료와 실패를 한 번 읽음">
        <div style={{ maxWidth: 448 }} className="demo-col">
          <div className="demo-row">
            {(["uploading", "done", "error"] as const).map((s) => (
              <Button
                key={s}
                size="xs"
                variant="outline"
                data-testid={`to-${s}`}
                onPress={() => setStatus(s)}
              >
                {s}
              </Button>
            ))}
          </div>
          <div data-testid="spoken">
            <FileList
              aria-label="바뀌는 목록"
              items={[
                {
                  id: "x",
                  name: "보고서.pdf",
                  status,
                  progress: 50,
                  error: "연결이 끊겼습니다.",
                },
              ]}
            />
          </div>
        </div>
      </Section>
      <Section id="long" title="긴 이름 · 빈 목록">
        <div style={{ maxWidth: 328 }}>
          <FileList
            data-testid="long"
            aria-label="긴 이름 목록"
            items={[KO60, EN60].map((name) => ({
              id: name,
              name: `${name}.pdf`,
              status: "error",
              error: name,
              actions: { onRemove: () => {} },
            }))}
          />
          <FileList data-testid="none" aria-label="빈 목록" items={[]} />
        </div>
      </Section>
    </>
  )
}
