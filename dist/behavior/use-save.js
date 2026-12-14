"use client";
// 저장 폼 공통 — 읽기 · 검사 · 보내기(한 시도 한 키) · 결과(명세 105 · 대런 웹 settings-forms.tsx useSave)
// 성공은 토스트(폼을 밀지 않음), 거절 · 오류는 폼 위 얼럿(result), 값은 그대로. 문제 코드는 앱이 onReject에서 본다
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { notify } from "../notice/toast-store.js";
import { focusFirstError } from "./forms.js";
import { useAttemptKey } from "./use-attempt-key.js";
export function useSave({ send, doneMessage, failed, refresh, focus = "field", onReject, }) {
    const attempt = useAttemptKey();
    const [errors, setErrors] = useState({});
    const [isPending, setPending] = useState(false);
    const [result, setResult] = useState(null);
    const busy = useRef(false);
    const showErrors = (form, errs) => {
        flushSync(() => setErrors(errs));
        if (focus === "field")
            focusFirstError(form);
    };
    const run = async (form, read, afterOk) => {
        if (busy.current)
            return;
        const errs = {};
        const body = read(errs);
        if (Object.keys(errs).length)
            return showErrors(form, errs);
        // 앞 시도의 오류를 제거한 뒤에도 틀린 필드(일부만 채운 날짜 — 값은 "")이 있으면 보내지 않는다
        flushSync(() => setErrors({}));
        if (focusFirstError(form))
            return;
        busy.current = true;
        setPending(true);
        setResult(null);
        let r;
        try {
            r = await send(body, attempt.keyFor(JSON.stringify(body)));
        }
        catch {
            r = { ok: false, problem: failed, isRetryable: true };
        }
        attempt.settle(r.ok || !r.isRetryable);
        busy.current = false;
        setPending(false);
        if (r.ok) {
            if (r.warning)
                setResult({
                    tone: "warning",
                    title: r.warning.title,
                    text: r.warning.detail,
                });
            if (doneMessage)
                notify.success(doneMessage);
            afterOk?.();
            refresh?.();
            return;
        }
        if (r.errors && Object.keys(r.errors).length)
            showErrors(form, r.errors);
        const problem = r.problem;
        if (!problem || onReject?.(problem))
            return;
        setResult({
            tone: "danger",
            title: problem.title,
            text: problem.detail,
            retry: r.isRetryable,
        });
    };
    return { errors, setErrors, isPending, result, setResult, run };
}
