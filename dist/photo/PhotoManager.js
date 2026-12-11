"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 92 사진 관리 — 올리기 · 순서 · 대표 · 변경 · 삭제. 파일을 저장하지 않고 주소만 받는다(줄이기 · 저장은 앱).
// 대런 어드민 app/(admin)/products/_components/product-photos.tsx:81-889 · 되살림-A 92r
//  - 대표는 순서와 따로 — 「대표 지정」은 순서를 바꾸지 않고 배지가 사진을 따라간다. 대표를 삭제하면 남은 첫 장이 대표(확인 창에 한 줄)
//  - 누를 때마다 저장, 한 번에 하나(저장 중 누르면 상태 글) · 여러 장은 한 장씩 차례로 · 형식이 틀린 파일은 자리를 먹지 않음
//  - 실패: 그 줄에 이유 + 「다시 업로드」 · 충돌(conflict)은 구역 알림 + 「새로고침」(끝나면 초점은 제목)
//    · 끊김 · 5xx(unsure)는 새로 받아 이미 붙은 줄을 걷고 나머지만 다시 · 오프라인이면 온라인이 된 뒤 새로 받음
//  - 올리는 중 떠나면 안내(61 useLeaveGuard — 새로고침 · 탭 닫기는 브라우저 경고)
/* eslint-disable @next/next/no-img-element */
import { ArrowDown, ArrowUp, ImageOff, ImagePlus, LoaderCircle, Replace, Star, Trash2, } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, } from "react";
import { useLeaveGuard } from "../behavior/leave-guard-store.js";
import { Button } from "../button/Button.js";
import { PanelFrame } from "../card/Panel.js";
import { useCopy } from "../copy/copy-context.js";
import { domProps } from "../core/dom-props.js";
import { SrGap } from "../core/sr-gap.js";
import { Alert, AlertActions } from "../notice/Alert.js";
import { EmptyState } from "../notice/EmptyState.js";
import { ConfirmDialog } from "../overlay/ConfirmDialog.js";
import { StatusIcon } from "../status/StatusIcon.js";
import { usePhotoLoad } from "./use-photo.js";
import { useRenderState } from "../core/render-state.js";
const ACCEPT = ["image/jpeg", "image/png", "image/webp"];
const ICON = { up: ArrowUp, down: ArrowDown, first: Star };
/** 그림으로 읽히는가 — 이름만 .jpg인 다른 파일을 거른다 */
async function readable(file) {
    try {
        const b = await createImageBitmap(file);
        b.close();
        return true;
    }
    catch {
        return false;
    }
}
const isConflict = (r) => !r.ok && "conflict" in r;
const isUnsure = (r) => !r.ok && "unsure" in r;
export function PhotoManager({ label, images, cover: coverProp, limit = 5, accept = ACCEPT, acceptLabel, title, headingLevel = 3, description, emptyText, onUpload, onArrange, onReload, ...rest }) {
    const copy = useCopy();
    const c = copy.photoManager;
    const [list, setList] = useRenderState(images);
    const [cover, setCover] = useRenderState(coverProp);
    const [seen, setSeen] = useState(images);
    // 앱이 새 목록을 주면 그것으로(렌더 중 맞추기) — 키가 같은 줄은 그대로 남아 초점 · 올리는 줄 · 상태 글이 흔들리지 않는다
    if (images !== seen) {
        setSeen(images);
        setList(images);
        setCover(coverProp);
    }
    const listRef = useRef(list);
    const coverRef = useRef(cover);
    const imagesRef = useRef(images);
    useEffect(() => {
        listRef.current = list;
        coverRef.current = cover;
        imagesRef.current = images;
    }, [list, cover, images]);
    const apply = (next) => {
        listRef.current = next.images;
        coverRef.current = next.cover;
        setList(next.images);
        setCover(next.cover);
    };
    const [pending, setPending] = useState([]);
    const pendingRef = useRef(pending);
    useEffect(() => {
        pendingRef.current = pending;
    }, [pending]);
    const [busy, setBusy] = useState(false);
    const busyRef = useRef(false);
    const [status, setStatus] = useState("");
    const [problem, setProblem] = useState(null);
    const [conflict, setConflict] = useState(null);
    const [reloading, setReloading] = useState(false);
    const [removing, setRemoving] = useState(null);
    /** 삭제 뒤 초점 — undefined 삭제 안 함(연 단추) · null 마지막 한 장(올리기) · 키 그 줄의 삭제 */
    const afterRemove = useRef(undefined);
    /** 확인 창(56)이 닫힌 뒤 연 삭제 단추가 사라졌을 때의 자리 */
    const removeReturn = useRef(null);
    const addInput = useRef(null);
    const replaceInput = useRef(null);
    const replaceKey = useRef(null);
    const titleRef = useRef(null);
    const uploadBtn = useRef(null);
    const buttons = useRef(new Map());
    const seq = useRef(0);
    const full = list.length >= limit;
    const uploading = pending.some((p) => p.state === "uploading");
    // 올리는 중 떠나면 안내(05 40-24 — 61에 등록)
    useLeaveGuard({ isDirty: uploading });
    // 끊김 · 5xx 뒤 새로 받기 — 이 화면이 알던 목록과 새 목록을 견주어 붙은 줄을 걷는다
    const checkAfter = useRef(null);
    const [synced, setSynced] = useState(0);
    const waitOnline = useRef(false);
    const reload = async () => {
        try {
            await onReload();
        }
        finally {
            setSynced((n) => n + 1);
        }
    };
    const resync = () => {
        if (navigator.onLine)
            void reload();
        else
            waitOnline.current = true;
    };
    useEffect(() => {
        const h = () => {
            if (!waitOnline.current)
                return;
            waitOnline.current = false;
            void reload();
        };
        window.addEventListener("online", h);
        return () => window.removeEventListener("online", h);
    });
    useEffect(() => {
        if (!synced || !checkAfter.current)
            return;
        const known = checkAfter.current;
        checkAfter.current = null;
        const keys = imagesRef.current.map((i) => i.key);
        let fresh = keys.filter((k) => !known.includes(k)).length;
        const gone = new Set(pendingRef.current
            .filter((x) => x.checking && x.replace
            ? !keys.includes(x.replace)
            : x.checking && fresh-- > 0)
            .map((x) => x.id));
        setPending((all) => all.flatMap((x) => gone.has(x.id) ? [] : x.checking ? [{ ...x, checking: false }] : [x]));
        if (gone.size)
            setStatus(c.landed(gone.size, keys.length));
    }, [synced, c]);
    const ref = (key, action) => (el) => {
        buttons.current.set(`${key}:${action}`, el);
    };
    /**
     * 같은 사진의 같은 단추 → 없으면 옆(아래로 · 위로 · 변경) → 제목. 바뀐 목록을 그린 뒤(레이아웃 효과)에 준다 —
     * 그림 틀 두 번 뒤에 주면 느린 엔진에서 아직 옛 목록이라, 옮긴 사진의 옛 「위로」(곧 사라짐)나 새 사진 키가 없어 제목에 갔다
     * (스팀덱 Windows WebKit UC-92-03 · 06 초점이 H3 · BODY에 30초 · 맥 LATE_RENDER=50 주입 12/12 빨강 2026-12-10).
     * 요청은 목록 바꿈(apply)과 같은 일괄 그림에 들어간다(React 자동 일괄 — 같은 일감 안의 상태 바꿈)
     */
    const focusWant = useRef(null);
    const [focusAsk, setFocusAsk] = useState(0);
    const focusLater = (key, action) => {
        focusWant.current = { key, action };
        setFocusAsk((n) => n + 1);
    };
    useLayoutEffect(() => {
        const want = focusWant.current;
        if (!want)
            return;
        focusWant.current = null;
        const order = want.action === "down"
            ? [want.action, "up", "replace"]
            : [want.action, "down", "up", "replace"];
        for (const a of order) {
            const el = buttons.current.get(`${want.key}:${a}`);
            if (el?.isConnected)
                return el.focus();
        }
        titleRef.current?.focus();
    }, [focusAsk]);
    const begin = () => {
        if (busyRef.current) {
            setStatus(c.busy);
            return false;
        }
        busyRef.current = true;
        setBusy(true);
        return true;
    };
    const end = () => {
        busyRef.current = false;
        setBusy(false);
    };
    const arrange = async (keys, next) => {
        const base = listRef.current.map((i) => i.key);
        let r;
        try {
            r = await onArrange({
                base,
                baseCover: coverRef.current,
                keys,
                cover: next,
            });
        }
        catch {
            r = { ok: false, unsure: { title: c.saveFailed } };
        }
        if (r.ok) {
            apply(r);
            setProblem(null);
            return true;
        }
        if (isConflict(r))
            setConflict(r.conflict);
        else if (isUnsure(r)) {
            setProblem(r.unsure);
            resync();
        }
        else
            setProblem(r.problem);
        return false;
    };
    const move = async (index, to, action) => {
        if (!begin())
            return;
        const keys = list.map((i) => i.key);
        const [key] = keys.splice(index, 1);
        keys.splice(to, 0, key);
        const done = await arrange(keys, cover);
        end();
        if (!done)
            return;
        setStatus(c.moved(index + 1, to + 1));
        focusLater(key, action);
    };
    const makeCover = async (index) => {
        if (!begin())
            return;
        const keys = list.map((i) => i.key);
        const done = await arrange(keys, keys[index]);
        end();
        if (!done)
            return;
        setStatus(c.coverSet(index + 1));
        focusLater(keys[index], "first");
    };
    const coverAfterRemove = (key) => {
        const keys = list.map((i) => i.key).filter((k) => k !== key);
        return key === cover ? (keys[0] ?? null) : cover;
    };
    const remove = async (key) => {
        if (!begin())
            return;
        const index = list.findIndex((i) => i.key === key);
        const keys = list.map((i) => i.key).filter((k) => k !== key);
        const nextCover = coverAfterRemove(key);
        const done = await arrange(keys, nextCover);
        end();
        if (!done)
            return;
        setStatus(c.removed(index + 1, keys.length) +
            (key === cover && nextCover
                ? c.coverNow(keys.indexOf(nextCover) + 1)
                : ""));
        // 다음 줄의 삭제 → 마지막 한 장이었으면 올리기
        afterRemove.current = keys[Math.min(index, keys.length - 1)] ?? null;
    };
    /** 한 장 — 성공이면 새 목록, 끊김이면 "unsure", 아니면 그 줄에 이유 */
    const uploadOne = async (p) => {
        const fail = (pr, retry, checking = false) => {
            setPending((all) => all.map((x) => x.id === p.id
                ? { ...x, state: "failed", problem: pr, retry, checking }
                : x));
            return null;
        };
        setPending((all) => all.map((x) => x.id === p.id
            ? { ...x, state: "uploading", problem: undefined, checking: false }
            : x));
        if (!p.read) {
            if (!(await readable(p.file)))
                return fail({ title: c.unreadable, detail: c.unreadableDetail }, false);
            p.read = true;
        }
        let r;
        try {
            r = await onUpload(p.file, { replace: p.replace });
        }
        catch {
            r = { ok: false, unsure: { title: c.failed } };
        }
        if (isConflict(r)) {
            setPending((all) => all.filter((x) => x.id !== p.id));
            setConflict(r.conflict);
            return null;
        }
        if (isUnsure(r)) {
            fail(r.unsure, true, true);
            return "unsure";
        }
        if (!r.ok)
            return fail(r.problem, r.canRetry ?? true);
        setPending((all) => all.filter((x) => x.id !== p.id));
        apply(r);
        return r.images;
    };
    const runUploads = async (items, rejected = 0, replace = items[0]?.replace) => {
        let added = 0;
        let unsureAny = false;
        for (const p of items) {
            const before = listRef.current.map((i) => i.key);
            const after = await uploadOne(p);
            if (after === "unsure")
                unsureAny = true;
            if (!after || after === "unsure")
                continue;
            added++;
            const at = after.findIndex((i) => !before.includes(i.key));
            if (p.replace && at >= 0) {
                setStatus(c.replaced(at + 1));
                focusLater(after[at].key, "replace");
            }
            else
                setStatus(c.uploaded(after.length, after.length));
        }
        // 못 올린 것이 있으면 묶음 끝에 한 줄(줄 상태만으로는 읽히지 않는다)
        const missed = rejected + items.length - added;
        if (missed) {
            const total = listRef.current.length;
            setStatus(replace && !added
                ? c.replaceFailed(listRef.current.findIndex((i) => i.key === replace) + 1)
                : c.missed(added, missed, total));
        }
        if (unsureAny) {
            checkAfter.current = listRef.current.map((i) => i.key);
            resync();
        }
    };
    const choose = async (files, replace) => {
        if (!files.length || !begin())
            return;
        setProblem(null);
        const room = replace ? 1 : limit - listRef.current.length;
        let taken = 0;
        const items = files.map((file) => {
            const id = `p${++seq.current}`;
            if (!accept.includes(file.type))
                return {
                    id,
                    file,
                    state: "failed",
                    problem: { title: c.notPhoto, detail: c.notPhotoDetail(acceptLabel) },
                    retry: false,
                };
            if (taken++ >= room)
                return {
                    id,
                    file,
                    state: "failed",
                    problem: { title: c.overLimit, detail: c.overLimitDetail(limit) },
                    retry: false,
                };
            return { id, file, state: "uploading", retry: true, replace };
        });
        setPending((all) => [...all, ...items]);
        await runUploads(items.filter((p) => p.state === "uploading"), items.filter((p) => p.state === "failed").length, replace);
        end();
    };
    const retry = async (p) => {
        if (!begin())
            return;
        await runUploads([p]);
        end();
    };
    const startReplace = (key) => {
        if (busyRef.current)
            return void begin();
        replaceKey.current = key;
        replaceInput.current?.click();
    };
    const reloadAfterConflict = async () => {
        setReloading(true);
        try {
            await onReload();
        }
        finally {
            setReloading(false);
        }
        setConflict(null);
        setStatus(c.reloaded);
        requestAnimationFrame(() => titleRef.current?.focus());
    };
    const removeBody = (key) => {
        const next = key === cover ? coverAfterRemove(key) : null;
        return (c.removeBody +
            (next
                ? c.removeCoverMoves(list.findIndex((i) => i.key === next) + 1)
                : ""));
    };
    const acceptText = accept.join(",");
    const actionText = (a) => c[a];
    return (
    // 판은 48 — 제목이 구역 이름(aria-labelledby) · titleRef를 주어 제목이 tabIndex=-1(충돌 뒤 초점 자리)
    _jsxs(PanelFrame, { ...domProps(rest), 
        // 사진 관리는 상태 글 · 순서 바꾸기가 있는 한 덩어리 — 구역 이름을 그대로 둔다(UC-92-12 · Panel 기본 div는 결정 174 D1)
        as: "section", slot: "photo-manager", title: title ?? c.title, headingLevel: headingLevel, description: description ?? c.description, titleRef: titleRef, children: [_jsx("input", { ref: addInput, type: "file", accept: acceptText, multiple: true, hidden: true, tabIndex: -1, "aria-label": c.pickAdd, "data-photo-input": "add", onChange: (e) => {
                    const files = [...(e.currentTarget.files ?? [])];
                    e.currentTarget.value = "";
                    void choose(files);
                } }), _jsx("input", { ref: replaceInput, type: "file", accept: acceptText, hidden: true, tabIndex: -1, "aria-label": c.pickReplace, "data-photo-input": "replace", onChange: (e) => {
                    const files = [...(e.currentTarget.files ?? [])].slice(0, 1);
                    e.currentTarget.value = "";
                    const key = replaceKey.current;
                    replaceKey.current = null;
                    if (key)
                        void choose(files, key);
                } }), _jsxs("div", { className: "kui-photo-upload", children: [_jsx(Button, { ref: uploadBtn, variant: "outline", isDisabled: full, isPending: uploading, 
                        // 처리 중 말은 기본 — 「업로드 중」을 덧붙이면 「이미지 업로드 업로드 중」(결정 174 C4)
                        startIcon: _jsx(ImagePlus, {}), labels: [c.upload, c.uploading], "data-slot": "photo-upload", onPress: () => {
                            if (busyRef.current)
                                begin();
                            else
                                addInput.current?.click();
                        }, children: c.upload }), _jsx("span", { className: "kui-photo-count", "data-slot": "photo-count", children: c.count(list.length, limit) }), full && _jsx(SrGap, {}), full && (_jsx("span", { className: "kui-photo-full", "data-slot": "photo-full", children: c.full(limit) }))] }), _jsx("p", { role: "status", className: "kui-photo-status", "data-slot": "photo-status", children: status }), conflict && (_jsx(Alert, { tone: "danger", live: "alert", title: conflict.title, description: conflict.detail, "data-kind": "conflict", children: _jsx(AlertActions, { children: _jsx(Button, { variant: "outline", size: "sm", isPending: reloading, onPress: () => void reloadAfterConflict(), children: c.reload }) }) })), problem && (_jsx(Alert, { tone: "danger", live: "alert", title: problem.title, description: problem.detail, "data-kind": "problem" })), list.length === 0 && pending.length === 0 ? (_jsx(EmptyState, { title: emptyText ?? c.empty })) : (_jsxs("ol", { "aria-label": c.list(label), "aria-busy": busy, className: "kui-photo-list", "data-slot": "photo-list", children: [list.map((img, i) => (_jsxs("li", { className: "kui-photo-row", "data-photo-key": img.key, children: [_jsx(PhotoBox, { src: img.src, alt: c.alt(label, i + 1) }), _jsxs("div", { className: "kui-photo-name", children: [_jsx("span", { className: "kui-photo-number", children: c.image(i + 1) }), img.key === cover && _jsx(SrGap, {}), img.key === cover && (_jsxs("span", { className: "kui-photo-cover", "data-slot": "photo-cover", children: [_jsx(Star, { "aria-hidden": "true", fill: "currentColor" }), c.cover] }))] }), _jsxs("div", { className: "kui-photo-actions", children: [["up", "down", "first"].map((a) => {
                                        const show = a === "up"
                                            ? i > 0
                                            : a === "down"
                                                ? i < list.length - 1
                                                : img.key !== cover;
                                        const Icon = ICON[a];
                                        // 없는 단추는 같은 폭 빈자리 — 줄마다 단추 x가 같다
                                        if (!show)
                                            return (_jsx("span", { className: "kui-photo-gap", "aria-hidden": "true", children: _jsx(Button, { variant: "outline", isDisabled: true, startIcon: _jsx(Icon, {}), children: actionText(a) }) }, a));
                                        return (_jsx(Button, { ref: ref(img.key, a), variant: "outline", startIcon: _jsx(Icon, {}), "aria-label": c.action(i + 1, actionText(a)), "data-action": a, onPress: () => void (a === "first"
                                                ? makeCover(i)
                                                : move(i, a === "up" ? i - 1 : i + 1, a)), children: actionText(a) }, a));
                                    }), _jsx(Button, { ref: ref(img.key, "replace"), variant: "outline", startIcon: _jsx(Replace, {}), "aria-label": c.action(i + 1, c.replace), "data-action": "replace", onPress: () => startReplace(img.key), children: c.replace }), _jsx(Button, { ref: ref(img.key, "remove"), variant: "ghost", tone: "danger", startIcon: _jsx(Trash2, {}), "aria-label": c.action(i + 1, c.remove), "data-action": "remove", onPress: () => {
                                            if (busyRef.current)
                                                return void begin();
                                            setRemoving({
                                                key: img.key,
                                                opener: buttons.current.get(`${img.key}:remove`) ?? null,
                                            });
                                        }, children: c.remove })] })] }, img.key))), pending.map((p) => (_jsx(PendingRow, { p: p, onRetry: () => void retry(p), onDismiss: () => setPending((all) => all.filter((x) => x.id !== p.id)) }, p.id)))] })), removing && (_jsx(ConfirmDialog, { isOpen: true, onOpenChange: (open) => {
                    if (open)
                        return;
                    const k = afterRemove.current;
                    afterRemove.current = undefined;
                    const target = k === undefined
                        ? removing.opener
                        : k === null
                            ? uploadBtn.current
                            : (buttons.current.get(`${k}:remove`) ?? null);
                    removeReturn.current = target?.isConnected
                        ? target
                        : uploadBtn.current;
                    setRemoving(null);
                }, returnFocus: removeReturn, title: c.removeTitle(list.findIndex((i) => i.key === removing.key) + 1), action: c.remove, cancel: c.cancel, onConfirm: () => remove(removing.key), children: removeBody(removing.key) }))] }));
}
function PhotoBox({ src, alt }) {
    const copy = useCopy();
    const [load, imgRef] = usePhotoLoad(src);
    const bad = load.state === "failed" || load.state === "none";
    return (_jsx("div", { className: "kui-photo-box", "data-photo": load.state, children: bad ? (_jsx(ImageOff, { role: "img", "aria-label": copy.photo.failed(alt), className: "kui-photo-broken" })) : (_jsx("img", { ref: imgRef, src: load.url ?? undefined, alt: alt, width: 64, height: 64, loading: "lazy", decoding: "async", className: "kui-photo-img", "data-fit": "contain", onLoad: load.onLoad, onError: load.onError })) }));
}
function PendingRow({ p, onRetry, onDismiss, }) {
    const c = useCopy().photoManager;
    const failed = p.state === "failed";
    return (_jsxs("li", { className: "kui-photo-row", "data-photo-pending": p.state, children: [_jsx("div", { className: "kui-photo-box", "data-pending": "", children: failed ? (_jsx("span", { className: "kui-photo-x", children: _jsx(StatusIcon, { kind: "danger", size: 20 }) })) : (_jsx(LoaderCircle, { "aria-hidden": "true", className: "kui-photo-spin" })) }), _jsxs("div", { className: "kui-photo-pending", children: [_jsxs("span", { className: "kui-photo-pending-name", children: [failed ? c.failed : c.uploading, " \u2014 ", p.file.name] }), failed && p.problem && (_jsxs("span", { className: "kui-photo-why", children: [p.problem.title, p.problem.detail && ` — ${p.problem.detail}`] }))] }), failed && (_jsxs("div", { className: "kui-photo-actions", children: [p.retry && !p.checking && (_jsx(Button, { variant: "outline", "aria-label": c.retryOne(p.file.name), "data-action": "retry", onPress: onRetry, children: c.retry })), _jsx(Button, { variant: "ghost", "aria-label": c.dismissOne(p.file.name), "data-action": "dismiss", onPress: onDismiss, children: c.dismiss })] }))] }));
}
