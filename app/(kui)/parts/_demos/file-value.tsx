"use client"

import { useState } from "react"
import { Button, ButtonLink, FileValue } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

/** 정보 목록(44)의 한 행 — 44가 오기 전의 자리 표시자 */
function Row({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 120px) minmax(0, 1fr)",
        gap: 12,
        alignItems: "start",
      }}
    >
      <dt style={{ color: "var(--muted)" }}>{label}</dt>
      <dd style={{ margin: 0, minWidth: 0 }}>{children}</dd>
    </div>
  )
}

function Actions({ name, onStart }: { name: string; onStart: () => void }) {
  return (
    <>
      <ButtonLink
        href="/icon.svg"
        target="_blank"
        size="sm"
        variant="outline"
        srText={`(${name} · 새 탭)`}
        data-testid="open"
      >
        새 탭에서 열기
      </ButtonLink>
      <ButtonLink
        href="/icon.svg"
        download={name}
        size="sm"
        variant="outline"
        aria-label={`${name} 다운로드`}
        onStart={onStart}
        data-testid="download"
      >
        다운로드
      </ButtonLink>
      <Button
        size="sm"
        variant="outline"
        aria-label={`${name} 교체`}
        data-testid="replace"
      >
        등록증 교체
      </Button>
    </>
  )
}

export default function FileValueDemo() {
  const [starts, setStarts] = useState(0)
  return (
    <>
      <Section id="base" title="파일 하나 — 첫 줄 이름 · 다음 줄 버튼">
        <dl className="demo-col" style={{ margin: 0 }}>
          <Row label="사업자등록증">
            <FileValue
              data-testid="file"
              name="사업자등록증.pdf"
              size="240KB"
              actions={
                <Actions
                  name="사업자등록증"
                  onStart={() => setStarts((n) => n + 1)}
                />
              }
            />
          </Row>
          <Row label="없음">
            <FileValue
              data-testid="none"
              actions={
                <Button size="sm" variant="outline" data-testid="register">
                  등록증 등록
                </Button>
              }
            />
          </Row>
          <Row label="권한 없음">
            <FileValue
              data-testid="locked"
              name="사업자등록증.pdf"
              size="240KB"
              isLocked
              actions={<Button size="sm">새 탭에서 열기</Button>}
            />
          </Row>
          <Row label="없음 + 권한 없음">
            <FileValue
              data-testid="none-locked"
              isLocked
              actions={<Button size="sm">등록증 등록</Button>}
            />
          </Row>
        </dl>
        <p>
          내려받기 시작 알림(앱){" "}
          <TestOut data-testid="starts">{starts}</TestOut>
        </p>
      </Section>
      <Section id="many" title="여러 파일 — 반복">
        <div className="demo-col" data-testid="many">
          {["계약서.pdf", "통장 사본.png", "인감 증명.pdf"].map((n) => (
            <FileValue
              key={n}
              name={n}
              size="1.2MB"
              actions={
                <ButtonLink
                  href="/icon.svg"
                  download={n}
                  size="sm"
                  variant="outline"
                  aria-label={`${n} 다운로드`}
                >
                  다운로드
                </ButtonLink>
              }
            />
          ))}
        </div>
      </Section>
      <Section id="long" title="긴 이름">
        <div style={{ maxWidth: 320 }} className="demo-col">
          <FileValue data-testid="ko60" name={`${KO60}.pdf`} size="240KB" />
          <FileValue data-testid="en60" name={`${EN60}.pdf`} size="240KB" />
        </div>
      </Section>
    </>
  )
}
