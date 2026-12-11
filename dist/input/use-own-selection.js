import { useEffect } from "react";
// 남의 선택을 되찾지 않기(결정 190) — input-otp는 문서의 selectionchange마다 초점이 제 입력에 있으면 글자를 다시 고른다(한 자리 = 한 글자).
// VoiceOver 커서가 다음 글로 넘어가면 문서의 선택은 그 글로 가고 DOM 초점은 입력에 남는다. 그때 입력의 selectionStart · End는 0 · 0이라
// input-otp는 「커서가 맨 앞」으로 알고 setSelectionRange(0, 1)을 부르고, 그 부름이 선택을 입력으로 되돌려 VoiceOver가 끌려온다
// (값이 있는 칸에서 갇힘 · 맥 2026-12-11 tests/sr/otp-probe.spec.mjs 2차 · setSelectionRange가 초점을 되찾는 것은 WebKit 버그 224425 · 고치지 않음).
// 근거: react-aria useDateSegment — 문서의 선택이 제 칸 안에 있을 때만 다시 고른다(「그러지 않으면 초점을 빼앗아 온다」 · react-spectrum #10259).
// 문서의 선택이 입력 밖이면 그 selectionchange를 input-otp(document 캡처)보다 먼저(window 캡처) 멈춘다.
//   제 선택: 입력 안의 선택은 바깥에서 부모 요소 자리로 보인다(Chromium · WebKit). Firefox는 입력의 선택이 문서의 선택과 따로이고 사건이 입력에서 난다.
//   스크립트가 보낸 사건(isTrusted 거짓 — input-otp가 지움 뒤 스스로 보냄)은 그대로 지나간다
export function useOwnSelection(rootRef) {
    useEffect(() => {
        const guard = (e) => {
            const input = rootRef.current?.querySelector("input");
            if (!input || document.activeElement !== input)
                return;
            if (!e.isTrusted || e.target === input)
                return;
            const at = document.getSelection()?.anchorNode;
            if (at && (at === input.parentNode || input.contains(at)))
                return;
            e.stopImmediatePropagation();
        };
        window.addEventListener("selectionchange", guard, true);
        return () => window.removeEventListener("selectionchange", guard, true);
    }, [rootRef]);
}
