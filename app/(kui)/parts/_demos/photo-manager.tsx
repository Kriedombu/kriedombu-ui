"use client"

import { useRef, useState } from "react"
import {
  Button,
  PhotoManager,
  type ManagedImage,
  type PhotoArrange,
  type PhotoResult,
} from "kriedombu-ui"

import { KO60, Section } from "./_section"
import { BROKEN, SHOTS } from "./_photos"
import { TestOut } from "./_test-out"

type Mode =
  "ok" | "conflict" | "unsure-landed" | "unsure-lost" | "problem" | "slow"
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const OFFLINE = {
  title: "연결이 끊겼습니다",
  detail: "잠시 뒤 다시 시도해 주십시오.",
}

/** 견본의 서버 — 앱이 가진 목록 · 대표와 요청 수 */
function Manager({
  id,
  initial,
  cover: initialCover = null,
  limit = 5,
  controls = false,
  ...props
}: {
  id: string
  initial: ManagedImage[]
  cover?: string | null
  limit?: number
  controls?: boolean
  accept?: readonly string[]
  acceptLabel?: string
  emptyText?: string
  label?: string
}) {
  const server = useRef({ images: initial, cover: initialCover })
  const [view, setView] = useState(() => ({
    images: initial,
    cover: initialCover,
  }))
  const mode = useRef<Mode>("ok")
  const [shown, setShown] = useState<Mode>("ok")
  const [calls, setCalls] = useState({ arrange: 0, upload: 0, inflight: 0 })
  const seq = useRef(0)
  const live = useRef(0)
  const take = () => {
    const m = mode.current
    if (m !== "slow") {
      mode.current = "ok"
      setShown("ok")
    }
    return m
  }
  const begin = (k: "arrange" | "upload") => {
    live.current++
    setCalls((c) => ({
      ...c,
      [k]: c[k] + 1,
      inflight: Math.max(c.inflight, live.current),
    }))
  }
  const ok = (): PhotoResult => ({ ok: true, ...server.current })
  const onArrange = async (c: PhotoArrange): Promise<PhotoResult> => {
    begin("arrange")
    const m = take()
    await wait(m === "slow" ? 3000 : 400)
    live.current--
    if (!navigator.onLine) return { ok: false, unsure: OFFLINE }
    if (m === "conflict") {
      // 다른 관리자가 먼저 순서를 바꿈
      server.current = {
        images: [...server.current.images].reverse(),
        cover: server.current.cover,
      }
      return {
        ok: false,
        conflict: {
          title: "다른 관리자가 먼저 이미지를 변경했습니다",
          detail: "새로고침한 뒤 다시 시도해 주십시오.",
        },
      }
    }
    const byKey = new Map(server.current.images.map((i) => [i.key, i]))
    server.current = {
      images: c.keys.map((k) => byKey.get(k)!).filter(Boolean),
      cover: c.cover,
    }
    return ok()
  }
  const onUpload = async (
    file: File,
    { replace }: { replace?: string }
  ): Promise<PhotoResult> => {
    begin("upload")
    const m = take()
    await wait(m === "slow" ? 3000 : 400)
    live.current--
    if (!navigator.onLine) return { ok: false, unsure: OFFLINE }
    if (m === "problem")
      return {
        ok: false,
        problem: {
          title: "업로드하지 못했습니다",
          detail: "파일이 너무 큽니다.",
        },
        canRetry: false,
      }
    if (m === "conflict")
      return {
        ok: false,
        conflict: {
          title: "다른 관리자가 먼저 이미지를 변경했습니다",
          detail: "새로고침한 뒤 다시 시도해 주십시오.",
        },
      }
    const key = `${id}-n${++seq.current}`
    const item = { key, src: URL.createObjectURL(file) }
    const cur = server.current
    if (m !== "unsure-lost") {
      const images = replace
        ? cur.images.map((i) => (i.key === replace ? item : i))
        : [...cur.images, item]
      const cover = !cur.cover || replace === cur.cover ? key : cur.cover
      server.current = { images, cover }
    }
    if (m === "unsure-landed" || m === "unsure-lost")
      return {
        ok: false,
        unsure: {
          title: "연결이 끊겼습니다",
          detail: "새로 받은 뒤 다시 업로드할 수 있습니다.",
        },
      }
    return ok()
  }
  const onReload = async () => {
    await wait(200)
    setView({ ...server.current, images: [...server.current.images] })
  }
  const set = (m: Mode) => {
    mode.current = m
    setShown(m)
  }
  return (
    <div className="demo-col">
      <PhotoManager
        data-testid={id}
        label={props.label ?? "이중골 택배 박스 A-12"}
        images={view.images}
        cover={view.cover}
        limit={limit}
        accept={props.accept}
        acceptLabel={props.acceptLabel}
        emptyText={props.emptyText}
        onUpload={onUpload}
        onArrange={onArrange}
        onReload={onReload}
      />
      {controls && (
        <div className="demo-row">
          {(
            [
              ["conflict", "다음 응답 충돌"],
              ["unsure-landed", "다음 업로드 끊김(저장됨)"],
              ["unsure-lost", "다음 업로드 끊김(저장 안 됨)"],
              ["problem", "다음 업로드 실패"],
              ["slow", "응답 늦게"],
            ] as const
          ).map(([m, text]) => (
            <Button
              key={m}
              variant="outline"
              data-testid={`${id}-${m}`}
              onPress={() => set(m)}
            >
              {text}
            </Button>
          ))}
          <TestOut data-testid={`${id}-mode`}>{shown}</TestOut>
          <TestOut data-testid={`${id}-arrange`}>{calls.arrange}</TestOut>
          <TestOut data-testid={`${id}-upload`}>{calls.upload}</TestOut>
          <TestOut data-testid={`${id}-inflight`}>{calls.inflight}</TestOut>
        </div>
      )}
    </div>
  )
}

const four = (p: string): ManagedImage[] => [
  { key: `${p}a`, src: SHOTS[0] },
  { key: `${p}b`, src: SHOTS[1] },
  { key: `${p}c`, src: BROKEN },
  { key: `${p}d`, src: SHOTS[3] },
]

export default function PhotoManagerDemo() {
  return (
    <>
      <Section id="main" title="네 장(셋째는 저장된 주소가 깨짐) · 대표는 둘째">
        <Manager id="pm" initial={four("m")} cover="mb" controls />
      </Section>
      <Section id="two" title="두 장 — 여러 장 업로드">
        <Manager id="pm2" initial={four("t").slice(0, 2)} cover="ta" controls />
      </Section>
      <Section id="empty" title="빈 상태">
        <Manager
          id="pm0"
          initial={[]}
          emptyText="이미지가 없습니다. 거래처 화면에는 분류 아이콘이 보입니다."
          controls
        />
      </Section>
      <Section id="full" title="가득 참(5 / 5장)">
        <Manager
          id="pmfull"
          initial={[...four("f"), { key: "fe", src: SHOTS[4] }]}
          cover="fa"
          controls
        />
      </Section>
      <Section id="over" title="한도보다 많음(6 / 5장)">
        <Manager
          id="pmover"
          initial={[
            ...four("o"),
            { key: "oe", src: SHOTS[4] },
            { key: "of", src: SHOTS[2] },
          ]}
          cover="oa"
        />
      </Section>
      <Section id="accept" title="받는 형식 PNG만 · 긴 이름">
        <Manager
          id="pmpng"
          initial={[{ key: "pa", src: SHOTS[0] }]}
          cover="pa"
          accept={["image/png"]}
          acceptLabel="PNG"
          label={KO60}
          controls
        />
      </Section>
    </>
  )
}
