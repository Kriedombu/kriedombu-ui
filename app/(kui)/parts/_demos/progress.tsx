"use client"

import { useEffect, useState, type MouseEvent } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  BusyNote,
  Button,
  ButtonLink,
  Popover,
  ProgressBar,
  useCopy,
  useNavBusy,
} from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

/** 정해진 때 뒤에 주소가 바뀌는 이동 — 내비게이션 진행 바는 루트(app/providers)에 있다. 보조 키 · 가운데 버튼은 브라우저의 새 탭으로 둔다(점검 4) */
const after = (ms: number | null, to: string) => (e: MouseEvent) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
  e.preventDefault()
  if (ms !== null) setTimeout(() => history.pushState(null, "", to), ms)
}

function ListBusy({
  ms,
  id,
  label,
}: {
  ms: number
  id: string
  label: string
}) {
  const [busy, setBusy] = useState(false)
  useNavBusy(busy)
  return (
    <Button
      variant="outline"
      data-testid={id}
      onPress={() => {
        setBusy(true)
        setTimeout(() => setBusy(false), ms)
      }}
    >
      {label}
    </Button>
  )
}

function Waiting() {
  const copy = useCopy()
  const [step, setStep] = useState(1)
  const [seconds, setSeconds] = useState(12)
  const [aborts, setAborts] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [])
  return (
    <>
      <BusyNote
        data-testid="busy"
        title="서류를 읽고 있습니다. 1분쯤 걸릴 수 있습니다."
        note={copy.busyNote.steps(step, 2)}
        elapsed={seconds}
        onAbort={() => setAborts((n) => n + 1)}
      />
      <div className="demo-row">
        <Button
          variant="outline"
          data-testid="next-step"
          onPress={() => setStep(2)}
        >
          다음 단계
        </Button>
        <TestOut data-testid="aborts">{aborts}</TestOut>
      </div>
      <BusyNote data-testid="busy-only" title="내보내는 중입니다." />
      <BusyNote
        data-testid="busy-end"
        title="내보내는 중입니다."
        spinnerPlacement="end"
        onAbort={() => {}}
      />
    </>
  )
}

export default function ProgressDemo() {
  const copy = useCopy()
  const here = useSearchParams().toString()
  return (
    <>
      <Section id="nav" title="내비게이션 진행 바">
        <TestOut data-testid="here">{here || "처음"}</TestOut>
        <div className="demo-row">
          <Link
            prefetch={false}
            className="inline-block py-1 underline"
            href="/parts/progress?go=fast"
            data-testid="fast"
            onClick={after(60, "/parts/progress?go=fast")}
          >
            빠른 이동
          </Link>
          <Link
            prefetch={false}
            className="inline-block py-1 underline"
            href="/parts/progress?go=slow"
            data-testid="slow"
            onClick={after(3000, "/parts/progress?go=slow")}
          >
            느린 이동(3초)
          </Link>
          <Link
            prefetch={false}
            className="inline-block py-1 underline"
            href="/parts/progress?go=never"
            data-testid="never"
            onClick={after(null, "")}
          >
            응답 없는 이동
          </Link>
          <Link
            prefetch={false}
            className="inline-block py-1 underline"
            href="/parts/progress?go=other"
            data-testid="other"
            onClick={after(null, "")}
          >
            다른 응답 없는 이동
          </Link>
          <ButtonLink href="/parts/mark" variant="outline" data-testid="real">
            진짜 이동
          </ButtonLink>
          <ListBusy ms={900} id="list" label="목록 쿼리 바꿈(0.9초)" />
          <ListBusy ms={60000} id="stuck" label="응답 없는 목록" />
          <Popover
            title="다이얼로그"
            trigger={
              <Button variant="outline" data-testid="pop">
                popover
              </Button>
            }
          >
            이동 중에도 열고 닫습니다.
          </Popover>
        </div>
        <div className="demo-row" data-testid="skip">
          <a
            className="inline-block py-1 underline"
            href="/parts/button"
            target="_blank"
          >
            새 탭
          </a>
          <a
            className="inline-block py-1 underline"
            href="/icon.svg"
            download="icon.svg"
          >
            내려받기
          </a>
          <Link
            prefetch={false}
            className="inline-block py-1 underline"
            href="/parts/progress"
          >
            같은 주소
          </Link>
          <a className="inline-block py-1 underline" href="#nav-hash">
            해시
          </a>
          <a
            className="inline-block py-1 underline"
            href="https://example.com/"
          >
            바깥
          </a>
        </div>
      </Section>
      <Section id="bar" title="진행 바">
        <div style={{ maxWidth: 360 }} className="demo-col">
          {[0, 1, 60, 99, 100].map((v) => (
            <ProgressBar
              key={v}
              data-testid={`v-${v}`}
              label={copy.progress.uploading("송장.pdf")}
              value={v}
            />
          ))}
          <ProgressBar
            data-testid="text"
            label={copy.progress.uploading("명세서.xlsx")}
            value={3}
            maxValue={8}
            valueText="3 / 8개"
          />
          <ProgressBar data-testid="over" label="업로드 중" value={130} />
          <ProgressBar data-testid="minus" label="업로드 중" value={-4} />
          <ProgressBar data-testid="unknown" label="내보내는 중" />
          <ProgressBar
            data-testid="hidden"
            label="숨은 이름"
            value={40}
            hideLabel
          />
          <ProgressBar
            data-testid="row"
            label="줄 안"
            value={40}
            hideLabel
            size="sm"
          />
        </div>
      </Section>
      <Section id="busy" title="오래 걸리는 일">
        <Waiting />
      </Section>
      <Section id="long" title="긴 글">
        <ProgressBar
          label={KO60}
          value={30}
          valueText={KO60}
          data-testid="ko"
        />
        <ProgressBar
          label={EN60}
          value={30}
          valueText={EN60}
          data-testid="en"
        />
        <BusyNote title={KO60} note={EN60} elapsed={3} />
        <BusyNote title={EN60} note={KO60} />
      </Section>
    </>
  )
}
