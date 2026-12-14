"use client"

// 92 사진 관리 — 올리기 · 순서 · 대표 · 변경 · 삭제. 파일을 저장하지 않고 주소만 받는다(줄이기 · 저장은 앱).
// 대런 어드민 app/(admin)/products/_components/product-photos.tsx:81-889 · 복원-A 92r
//  - 대표는 순서와 따로 — 「대표 지정」은 순서를 바꾸지 않고 배지가 사진을 따라간다. 대표를 삭제하면 남은 첫 장이 대표(확인 다이얼로그에 한 줄)
//  - 누를 때마다 저장, 한 번에 하나(저장 중 누르면 상태 글) · 여러 장은 한 장씩 차례로 · 형식이 틀린 파일은 자리를 먹지 않음
//  - 실패: 그 항목에 이유 + 「다시 업로드」 · 충돌(conflict)은 섹션 얼럿 + 「새로고침」(끝나면 포커스는 제목)
//    · 끊김 · 5xx(unsure)는 새로 받아 이미 붙은 항목을 제거하고 나머지만 다시 · 오프라인이면 온라인이 된 뒤 새로 받음
//  - 업로드 중 떠나면 안내(61 useLeaveGuard — 새로고침 · 탭 닫기는 브라우저 경고)
/* eslint-disable @next/next/no-img-element */
import {
  ArrowDown,
  ArrowUp,
  ImageOff,
  ImagePlus,
  LoaderCircle,
  Replace,
  Star,
  Trash2,
} from "lucide-react"
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"

import { useLeaveGuard } from "../behavior/leave-guard-store.ts"
import { Button } from "../button/Button.tsx"
import { PanelFrame } from "../card/Panel.tsx"
import { useCopy } from "../copy/copy-context.tsx"
import { domProps, type DomProps } from "../core/dom-props.ts"
import { SrGap } from "../core/sr-gap.tsx"
import { Alert, AlertActions } from "../notice/Alert.tsx"
import { EmptyState } from "../notice/EmptyState.tsx"
import { ConfirmDialog } from "../overlay/ConfirmDialog.tsx"
import { StatusIcon } from "../status/StatusIcon.tsx"
import { usePhotoLoad } from "./use-photo.ts"
import { useRenderState } from "../core/render-state.ts"

export type ManagedImage = { key: string; src: string | null }
export type PhotoProblem = { title: string; detail?: string }
export type PhotoResult =
  | { ok: true; images: ManagedImage[]; cover: string | null }
  | { ok: false; problem: PhotoProblem; canRetry?: boolean }
  | { ok: false; conflict: PhotoProblem }
  | { ok: false; unsure: PhotoProblem }
export type PhotoArrange = {
  /** 지금 들고 있는 목록 · 대표(서버가 비교) */
  base: string[]
  baseCover: string | null
  keys: string[]
  cover: string | null
}

export type PhotoManagerProps = DomProps & {
  /** 상품 이름(대체 글) */
  label: string
  images: readonly ManagedImage[]
  cover: string | null
  /** 최대 장수 */
  limit?: number
  /** 받는 형식 */
  accept?: readonly string[]
  /** 형식 글(「JPG · PNG」) — 형식이 틀린 파일의 이유에 쓴다 */
  acceptLabel?: string
  /** 섹션 제목 — 섹션 이름(aria-labelledby). 기본 「이미지」 */
  title?: string
  headingLevel?: 2 | 3 | 4
  /** 제목 아래 안내 — 기본은 대표 지정 · 저장 방식을 알리는 문구(photoManager.description) */
  description?: ReactNode
  /** 0장일 때 */
  emptyText?: ReactNode
  onUpload: (file: File, options: { replace?: string }) => Promise<PhotoResult>
  onArrange: (change: PhotoArrange) => Promise<PhotoResult>
  /** 새로고침 — 앱이 images · cover를 새로 전달한다 */
  onReload: () => Promise<unknown>
}

type Action = "up" | "down" | "first" | "replace" | "remove"
type Pending = {
  id: string
  file: File
  state: "uploading" | "failed"
  problem?: PhotoProblem
  /** 「다시 업로드」를 보이나 — 형식 · 넘침 · 못 읽음은 다시 해도 같다 */
  retry: boolean
  /** 변경이면 바꿀 사진 */
  replace?: string
  /** 끊김 · 5xx — 새로 받은 뒤에야 「다시 업로드」 */
  checking?: boolean
  /** 그림으로 읽히는지 본 파일 */
  read?: boolean
}

const ACCEPT = ["image/jpeg", "image/png", "image/webp"] as const
const ICON = { up: ArrowUp, down: ArrowDown, first: Star } as const

/** 그림으로 읽히는가 — 이름만 .jpg인 다른 파일을 거른다 */
async function readable(file: File) {
  try {
    const b = await createImageBitmap(file)
    b.close()
    return true
  } catch {
    return false
  }
}

const isConflict = (
  r: PhotoResult
): r is { ok: false; conflict: PhotoProblem } => !r.ok && "conflict" in r
const isUnsure = (r: PhotoResult): r is { ok: false; unsure: PhotoProblem } =>
  !r.ok && "unsure" in r

export function PhotoManager({
  label,
  images,
  cover: coverProp,
  limit = 5,
  accept = ACCEPT,
  acceptLabel,
  title,
  headingLevel = 3,
  description,
  emptyText,
  onUpload,
  onArrange,
  onReload,
  ...rest
}: PhotoManagerProps) {
  const copy = useCopy()
  const c = copy.photoManager
  const [list, setList] = useRenderState<readonly ManagedImage[]>(images)
  const [cover, setCover] = useRenderState(coverProp)
  const [seen, setSeen] = useState(images)
  // 앱이 새 목록을 주면 그것으로(렌더 중 맞추기) — 키가 같은 항목은 그대로 남아 포커스 · 올리는 항목 · 상태 글이 흔들리지 않는다
  if (images !== seen) {
    setSeen(images)
    setList(images)
    setCover(coverProp)
  }
  const listRef = useRef(list)
  const coverRef = useRef(cover)
  const imagesRef = useRef(images)
  useEffect(() => {
    listRef.current = list
    coverRef.current = cover
    imagesRef.current = images
  }, [list, cover, images])
  const apply = (next: { images: ManagedImage[]; cover: string | null }) => {
    listRef.current = next.images
    coverRef.current = next.cover
    setList(next.images)
    setCover(next.cover)
  }
  const [pending, setPending] = useState<Pending[]>([])
  const pendingRef = useRef(pending)
  useEffect(() => {
    pendingRef.current = pending
  }, [pending])
  const [busy, setBusy] = useState(false)
  const busyRef = useRef(false)
  const [status, setStatus] = useState("")
  const [problem, setProblem] = useState<PhotoProblem | null>(null)
  const [conflict, setConflict] = useState<PhotoProblem | null>(null)
  const [reloading, setReloading] = useState(false)
  const [removing, setRemoving] = useState<{
    key: string
    opener: HTMLElement | null
  } | null>(null)
  /** 삭제 뒤 포커스 — undefined 삭제 안 함(연 버튼) · null 마지막 한 장(올리기) · 키 그 항목의 삭제 */
  const afterRemove = useRef<string | null | undefined>(undefined)
  /** 확인 다이얼로그(56)가 닫힌 뒤 연 삭제 버튼이 사라졌을 때의 위치 */
  const removeReturn = useRef<HTMLElement | null>(null)
  const addInput = useRef<HTMLInputElement>(null)
  const replaceInput = useRef<HTMLInputElement>(null)
  const replaceKey = useRef<string | null>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const uploadBtn = useRef<HTMLButtonElement>(null)
  const buttons = useRef(new Map<string, HTMLButtonElement | null>())
  const seq = useRef(0)

  const full = list.length >= limit
  const uploading = pending.some((p) => p.state === "uploading")
  // 업로드 중 떠나면 안내(05 40-24 — 61에 등록)
  useLeaveGuard({ isDirty: uploading })

  // 끊김 · 5xx 뒤 새로고침 — 이 화면이 알던 목록과 새 목록을 견주어 붙은 항목을 제거한다
  const checkAfter = useRef<string[] | null>(null)
  const [synced, setSynced] = useState(0)
  const waitOnline = useRef(false)
  const reload = async () => {
    try {
      await onReload()
    } finally {
      setSynced((n) => n + 1)
    }
  }
  const resync = () => {
    if (navigator.onLine) void reload()
    else waitOnline.current = true
  }
  useEffect(() => {
    const h = () => {
      if (!waitOnline.current) return
      waitOnline.current = false
      void reload()
    }
    window.addEventListener("online", h)
    return () => window.removeEventListener("online", h)
  })
  useEffect(() => {
    if (!synced || !checkAfter.current) return
    const known = checkAfter.current
    checkAfter.current = null
    const keys = imagesRef.current.map((i) => i.key)
    let fresh = keys.filter((k) => !known.includes(k)).length
    const gone = new Set(
      pendingRef.current
        .filter((x) =>
          x.checking && x.replace
            ? !keys.includes(x.replace)
            : x.checking && fresh-- > 0
        )
        .map((x) => x.id)
    )
    setPending((all) =>
      all.flatMap((x) =>
        gone.has(x.id) ? [] : x.checking ? [{ ...x, checking: false }] : [x]
      )
    )
    if (gone.size) setStatus(c.landed(gone.size, keys.length))
  }, [synced, c])

  const ref =
    (key: string, action: Action) => (el: HTMLButtonElement | null) => {
      buttons.current.set(`${key}:${action}`, el)
    }
  /**
   * 같은 사진의 같은 버튼 → 없으면 옆(아래로 · 위로 · 변경) → 제목. 바뀐 목록을 그린 뒤(레이아웃 효과)에 준다 —
   * 두 프레임 뒤에 주면 느린 엔진에서 아직 옛 목록이라, 옮긴 사진의 옛 「위로」(곧 사라짐)나 새 사진 키가 없어 제목에 갔다
   * (Windows WebKit UC-92-03 · 06 포커스가 H3 · BODY에 30초 · 맥 LATE_RENDER=50 주입 12/12 실패 2026-12-10).
   * 요청은 목록 바꿈(apply)과 같은 일괄 그림에 들어간다(React 자동 일괄 — 같은 일감 안의 상태 바꿈)
   */
  const focusWant = useRef<{ key: string; action: Action } | null>(null)
  const [focusAsk, setFocusAsk] = useState(0)
  const focusLater = (key: string, action: Action) => {
    focusWant.current = { key, action }
    setFocusAsk((n) => n + 1)
  }
  useLayoutEffect(() => {
    const want = focusWant.current
    if (!want) return
    focusWant.current = null
    const order: Action[] =
      want.action === "down"
        ? [want.action, "up", "replace"]
        : [want.action, "down", "up", "replace"]
    for (const a of order) {
      const el = buttons.current.get(`${want.key}:${a}`)
      if (el?.isConnected) return el.focus()
    }
    titleRef.current?.focus()
  }, [focusAsk])

  const begin = () => {
    if (busyRef.current) {
      setStatus(c.busy)
      return false
    }
    busyRef.current = true
    setBusy(true)
    return true
  }
  const end = () => {
    busyRef.current = false
    setBusy(false)
  }

  const arrange = async (keys: string[], next: string | null) => {
    const base = listRef.current.map((i) => i.key)
    let r: PhotoResult
    try {
      r = await onArrange({
        base,
        baseCover: coverRef.current,
        keys,
        cover: next,
      })
    } catch {
      r = { ok: false, unsure: { title: c.saveFailed } }
    }
    if (r.ok) {
      apply(r)
      setProblem(null)
      return true
    }
    if (isConflict(r)) setConflict(r.conflict)
    else if (isUnsure(r)) {
      setProblem(r.unsure)
      resync()
    } else setProblem(r.problem)
    return false
  }

  const move = async (index: number, to: number, action: Action) => {
    if (!begin()) return
    const keys = list.map((i) => i.key)
    const [key] = keys.splice(index, 1)
    keys.splice(to, 0, key)
    const done = await arrange(keys, cover)
    end()
    if (!done) return
    setStatus(c.moved(index + 1, to + 1))
    focusLater(key, action)
  }
  const makeCover = async (index: number) => {
    if (!begin()) return
    const keys = list.map((i) => i.key)
    const done = await arrange(keys, keys[index])
    end()
    if (!done) return
    setStatus(c.coverSet(index + 1))
    focusLater(keys[index], "first")
  }
  const coverAfterRemove = (key: string) => {
    const keys = list.map((i) => i.key).filter((k) => k !== key)
    return key === cover ? (keys[0] ?? null) : cover
  }
  const remove = async (key: string) => {
    if (!begin()) return
    const index = list.findIndex((i) => i.key === key)
    const keys = list.map((i) => i.key).filter((k) => k !== key)
    const nextCover = coverAfterRemove(key)
    const done = await arrange(keys, nextCover)
    end()
    if (!done) return
    setStatus(
      c.removed(index + 1, keys.length) +
        (key === cover && nextCover
          ? c.coverNow(keys.indexOf(nextCover) + 1)
          : "")
    )
    // 다음 항목의 삭제 → 마지막 한 장이었으면 올리기
    afterRemove.current = keys[Math.min(index, keys.length - 1)] ?? null
  }

  /** 한 장 — 성공이면 새 목록, 끊김이면 "unsure", 아니면 그 항목에 이유 */
  const uploadOne = async (
    p: Pending
  ): Promise<readonly ManagedImage[] | "unsure" | null> => {
    const fail = (pr: PhotoProblem, retry: boolean, checking = false) => {
      setPending((all) =>
        all.map((x) =>
          x.id === p.id
            ? { ...x, state: "failed", problem: pr, retry, checking }
            : x
        )
      )
      return null
    }
    setPending((all) =>
      all.map((x) =>
        x.id === p.id
          ? { ...x, state: "uploading", problem: undefined, checking: false }
          : x
      )
    )
    if (!p.read) {
      if (!(await readable(p.file)))
        return fail({ title: c.unreadable, detail: c.unreadableDetail }, false)
      p.read = true
    }
    let r: PhotoResult
    try {
      r = await onUpload(p.file, { replace: p.replace })
    } catch {
      r = { ok: false, unsure: { title: c.failed } }
    }
    if (isConflict(r)) {
      setPending((all) => all.filter((x) => x.id !== p.id))
      setConflict(r.conflict)
      return null
    }
    if (isUnsure(r)) {
      fail(r.unsure, true, true)
      return "unsure"
    }
    if (!r.ok) return fail(r.problem, r.canRetry ?? true)
    setPending((all) => all.filter((x) => x.id !== p.id))
    apply(r)
    return r.images
  }

  const runUploads = async (
    items: Pending[],
    rejected = 0,
    replace = items[0]?.replace
  ) => {
    let added = 0
    let unsureAny = false
    for (const p of items) {
      const before = listRef.current.map((i) => i.key)
      const after = await uploadOne(p)
      if (after === "unsure") unsureAny = true
      if (!after || after === "unsure") continue
      added++
      const at = after.findIndex((i) => !before.includes(i.key))
      if (p.replace && at >= 0) {
        setStatus(c.replaced(at + 1))
        focusLater(after[at].key, "replace")
      } else setStatus(c.uploaded(after.length, after.length))
    }
    // 못 올린 것이 있으면 묶음 끝에 한 줄(항목 상태만으로는 읽히지 않는다)
    const missed = rejected + items.length - added
    if (missed) {
      const total = listRef.current.length
      setStatus(
        replace && !added
          ? c.replaceFailed(
              listRef.current.findIndex((i) => i.key === replace) + 1
            )
          : c.missed(added, missed, total)
      )
    }
    if (unsureAny) {
      checkAfter.current = listRef.current.map((i) => i.key)
      resync()
    }
  }

  const choose = async (files: File[], replace?: string) => {
    if (!files.length || !begin()) return
    setProblem(null)
    const room = replace ? 1 : limit - listRef.current.length
    let taken = 0
    const items: Pending[] = files.map((file) => {
      const id = `p${++seq.current}`
      if (!accept.includes(file.type))
        return {
          id,
          file,
          state: "failed",
          problem: { title: c.notPhoto, detail: c.notPhotoDetail(acceptLabel) },
          retry: false,
        }
      if (taken++ >= room)
        return {
          id,
          file,
          state: "failed",
          problem: { title: c.overLimit, detail: c.overLimitDetail(limit) },
          retry: false,
        }
      return { id, file, state: "uploading", retry: true, replace }
    })
    setPending((all) => [...all, ...items])
    await runUploads(
      items.filter((p) => p.state === "uploading"),
      items.filter((p) => p.state === "failed").length,
      replace
    )
    end()
  }
  const retry = async (p: Pending) => {
    if (!begin()) return
    await runUploads([p])
    end()
  }
  const startReplace = (key: string) => {
    if (busyRef.current) return void begin()
    replaceKey.current = key
    replaceInput.current?.click()
  }
  const reloadAfterConflict = async () => {
    setReloading(true)
    try {
      await onReload()
    } finally {
      setReloading(false)
    }
    setConflict(null)
    setStatus(c.reloaded)
    requestAnimationFrame(() => titleRef.current?.focus())
  }

  const removeBody = (key: string) => {
    const next = key === cover ? coverAfterRemove(key) : null
    return (
      c.removeBody +
      (next
        ? c.removeCoverMoves(list.findIndex((i) => i.key === next) + 1)
        : "")
    )
  }
  const acceptText = accept.join(",")
  const actionText = (a: "up" | "down" | "first") => c[a]

  return (
    // 패널은 48 — 제목이 섹션 이름(aria-labelledby) · titleRef를 주어 제목이 tabIndex=-1(충돌 뒤 포커스 위치)
    <PanelFrame
      {...domProps(rest)}
      // 사진 관리는 상태 글 · 순서 바꾸기가 있는 한 덩어리 — 섹션 이름을 그대로 둔다(UC-92-12 · Panel 기본은 div)
      as="section"
      slot="photo-manager"
      title={title ?? c.title}
      headingLevel={headingLevel}
      description={description ?? c.description}
      titleRef={titleRef}
    >
      <input
        ref={addInput}
        type="file"
        accept={acceptText}
        multiple
        hidden
        tabIndex={-1}
        aria-label={c.pickAdd}
        data-photo-input="add"
        onChange={(e) => {
          const files = [...(e.currentTarget.files ?? [])]
          e.currentTarget.value = ""
          void choose(files)
        }}
      />
      <input
        ref={replaceInput}
        type="file"
        accept={acceptText}
        hidden
        tabIndex={-1}
        aria-label={c.pickReplace}
        data-photo-input="replace"
        onChange={(e) => {
          const files = [...(e.currentTarget.files ?? [])].slice(0, 1)
          e.currentTarget.value = ""
          const key = replaceKey.current
          replaceKey.current = null
          if (key) void choose(files, key)
        }}
      />
      <div className="kui-photo-upload">
        <Button
          ref={uploadBtn}
          variant="outline"
          isDisabled={full}
          isPending={uploading}
          // 처리 중 말은 기본 — 「업로드 중」을 덧붙이면 「이미지 업로드 업로드 중」
          startIcon={<ImagePlus />}
          labels={[c.upload, c.uploading]}
          data-slot="photo-upload"
          onPress={() => {
            if (busyRef.current) begin()
            else addInput.current?.click()
          }}
        >
          {c.upload}
        </Button>
        <span className="kui-photo-count" data-slot="photo-count">
          {c.count(list.length, limit)}
        </span>
        {full && <SrGap />}
        {full && (
          <span className="kui-photo-full" data-slot="photo-full">
            {c.full(limit)}
          </span>
        )}
      </div>
      <p role="status" className="kui-photo-status" data-slot="photo-status">
        {status}
      </p>
      {conflict && (
        <Alert
          tone="danger"
          live="alert"
          title={conflict.title}
          description={conflict.detail}
          data-kind="conflict"
        >
          <AlertActions>
            <Button
              variant="outline"
              size="sm"
              isPending={reloading}
              onPress={() => void reloadAfterConflict()}
            >
              {c.reload}
            </Button>
          </AlertActions>
        </Alert>
      )}
      {problem && (
        <Alert
          tone="danger"
          live="alert"
          title={problem.title}
          description={problem.detail}
          data-kind="problem"
        />
      )}
      {list.length === 0 && pending.length === 0 ? (
        <EmptyState title={emptyText ?? c.empty} />
      ) : (
        <ol
          aria-label={c.list(label)}
          aria-busy={busy}
          className="kui-photo-list"
          data-slot="photo-list"
        >
          {list.map((img, i) => (
            <li
              key={img.key}
              className="kui-photo-row"
              data-photo-key={img.key}
            >
              <PhotoBox src={img.src} alt={c.alt(label, i + 1)} />
              <div className="kui-photo-name">
                <span className="kui-photo-number">{c.image(i + 1)}</span>
                {img.key === cover && <SrGap />}
                {img.key === cover && (
                  <span className="kui-photo-cover" data-slot="photo-cover">
                    <Star aria-hidden="true" fill="currentColor" />
                    {c.cover}
                  </span>
                )}
              </div>
              <div className="kui-photo-actions">
                {(["up", "down", "first"] as const).map((a) => {
                  const show =
                    a === "up"
                      ? i > 0
                      : a === "down"
                        ? i < list.length - 1
                        : img.key !== cover
                  const Icon = ICON[a]
                  // 없는 버튼은 같은 너비 빈자리 — 항목마다 버튼 x가 같다
                  if (!show)
                    return (
                      <span
                        key={a}
                        className="kui-photo-gap"
                        aria-hidden="true"
                      >
                        <Button
                          variant="outline"
                          isDisabled
                          startIcon={<Icon />}
                        >
                          {actionText(a)}
                        </Button>
                      </span>
                    )
                  return (
                    <Button
                      key={a}
                      ref={ref(img.key, a)}
                      variant="outline"
                      startIcon={<Icon />}
                      aria-label={c.action(i + 1, actionText(a))}
                      data-action={a}
                      onPress={() =>
                        void (a === "first"
                          ? makeCover(i)
                          : move(i, a === "up" ? i - 1 : i + 1, a))
                      }
                    >
                      {actionText(a)}
                    </Button>
                  )
                })}
                <Button
                  ref={ref(img.key, "replace")}
                  variant="outline"
                  startIcon={<Replace />}
                  aria-label={c.action(i + 1, c.replace)}
                  data-action="replace"
                  onPress={() => startReplace(img.key)}
                >
                  {c.replace}
                </Button>
                <Button
                  ref={ref(img.key, "remove")}
                  variant="ghost"
                  tone="danger"
                  startIcon={<Trash2 />}
                  aria-label={c.action(i + 1, c.remove)}
                  data-action="remove"
                  onPress={() => {
                    if (busyRef.current) return void begin()
                    setRemoving({
                      key: img.key,
                      opener: buttons.current.get(`${img.key}:remove`) ?? null,
                    })
                  }}
                >
                  {c.remove}
                </Button>
              </div>
            </li>
          ))}
          {pending.map((p) => (
            <PendingRow
              key={p.id}
              p={p}
              onRetry={() => void retry(p)}
              onDismiss={() =>
                setPending((all) => all.filter((x) => x.id !== p.id))
              }
            />
          ))}
        </ol>
      )}
      {/* 삭제 확인(56) — 버튼으로만 닫히고 처리 중에는 잠김. 닫힌 뒤 포커스는 연 삭제 버튼, 그 항목이 지워졌으면 returnFocus(다음 항목의 삭제 · 없으면 올리기) */}
      {removing && (
        <ConfirmDialog
          isOpen
          onOpenChange={(open) => {
            if (open) return
            const k = afterRemove.current
            afterRemove.current = undefined
            const target =
              k === undefined
                ? removing.opener
                : k === null
                  ? uploadBtn.current
                  : (buttons.current.get(`${k}:remove`) ?? null)
            removeReturn.current = target?.isConnected
              ? target
              : uploadBtn.current
            setRemoving(null)
          }}
          returnFocus={removeReturn}
          title={c.removeTitle(
            list.findIndex((i) => i.key === removing.key) + 1
          )}
          action={c.remove}
          cancel={c.cancel}
          onConfirm={() => remove(removing.key)}
        >
          {removeBody(removing.key)}
        </ConfirmDialog>
      )}
    </PanelFrame>
  )
}

function PhotoBox({ src, alt }: { src: string | null; alt: string }) {
  const copy = useCopy()
  const [load, imgRef] = usePhotoLoad(src)
  const bad = load.state === "failed" || load.state === "none"
  return (
    <div className="kui-photo-box" data-photo={load.state}>
      {bad ? (
        <ImageOff
          role="img"
          aria-label={copy.photo.failed(alt)}
          className="kui-photo-broken"
        />
      ) : (
        <img
          ref={imgRef}
          src={load.url ?? undefined}
          alt={alt}
          width={64}
          height={64}
          loading="lazy"
          decoding="async"
          className="kui-photo-img"
          data-fit="contain"
          onLoad={load.onLoad}
          onError={load.onError}
        />
      )}
    </div>
  )
}

function PendingRow({
  p,
  onRetry,
  onDismiss,
}: {
  p: Pending
  onRetry: () => void
  onDismiss: () => void
}) {
  const c = useCopy().photoManager
  const failed = p.state === "failed"
  return (
    <li className="kui-photo-row" data-photo-pending={p.state}>
      <div className="kui-photo-box" data-pending="">
        {failed ? (
          <span className="kui-photo-x">
            <StatusIcon kind="danger" size={20} />
          </span>
        ) : (
          <LoaderCircle aria-hidden="true" className="kui-photo-spin" />
        )}
      </div>
      <div className="kui-photo-pending">
        <span className="kui-photo-pending-name">
          {failed ? c.failed : c.uploading} — {p.file.name}
        </span>
        {failed && p.problem && (
          <span className="kui-photo-why">
            {p.problem.title}
            {p.problem.detail && ` — ${p.problem.detail}`}
          </span>
        )}
      </div>
      {failed && (
        <div className="kui-photo-actions">
          {p.retry && !p.checking && (
            <Button
              variant="outline"
              aria-label={c.retryOne(p.file.name)}
              data-action="retry"
              onPress={onRetry}
            >
              {c.retry}
            </Button>
          )}
          <Button
            variant="ghost"
            aria-label={c.dismissOne(p.file.name)}
            data-action="dismiss"
            onPress={onDismiss}
          >
            {c.dismiss}
          </Button>
        </div>
      )}
    </li>
  )
}
