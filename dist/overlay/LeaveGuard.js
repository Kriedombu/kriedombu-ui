"use client";
import { jsx as _jsx } from "react/jsx-runtime";
// 61 떠날 때 안내의 창 — 앱 뿌리에 하나. 폼은 useLeaveGuard(behavior), 저장소는 behavior/leave-guard-store.ts
// 이 창이 없으면 useLeaveGuard만으로는 묻지 않고 옮긴다(admin-web D8 보고 — README 설치 절에 자리가 없었다). 개발 때는 저장소가 알린다
import { useEffect, useSyncExternalStore } from "react";
import { goAway, isAsking, leaveOpener, setNavigate, stayHere, subscribeLeave, watchLeave, } from "../behavior/leave-guard-store.js";
import { useCopy } from "../copy/copy-context.js";
import { ConfirmInner } from "./ConfirmDialog.js";
const never = () => false;
/** @root 앱 뿌리에 하나 — 없으면 useLeaveGuard의 떠날 때 창이 뜨지 않는다(docs/getting-started.md 5절 · check:usage ⑪) */
export function LeaveGuard({ navigate, ...rest }) {
    const copy = useCopy();
    const isOpen = useSyncExternalStore(subscribeLeave, isAsking, never);
    useEffect(() => {
        if (navigate)
            setNavigate(navigate);
    }, [navigate]);
    useEffect(watchLeave, []);
    return (_jsx(ConfirmInner, { ...rest, "data-leave": "screen", isOpen: isOpen, onOpenChange: (v) => {
            // 「떠나기」 뒤에는 이미 묻는 것이 없다
            if (!v && isAsking())
                stayHere();
        }, icon: "warning", tone: "primary", title: copy.leave.title, cancel: copy.leave.stay, action: copy.leave.go, opener: leaveOpener, onConfirm: goAway, children: copy.leave.body }));
}
