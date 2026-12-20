// 시드 색 하나 → 라이트 · 다크 한 세트(팔레트 판정 승인 2026-11-25 22:31 — 「대런만큼 · 고친 규칙 · 상태 색 물듦 · 잉크 색 보통」)
// 승인된 코드 research/데모/생성.mjs의 make(seed, mode, 2, true, "darren", 1)과 값이 같다(scripts/check-theme.mts가 대조한다)
import { contrast, distance, fromHct, hct, hex, lab, lch, until, } from "./color.js";
import { inverseRoles } from "./inverse.js";
import { placeholderRoles } from "./placeholder.js";
import scales from "./radix-scales.json" with { type: "json" };
const RX = scales;
const WHITE = "#ffffff";
const GRAYS = ["gray", "mauve", "slate", "sage", "olive", "sand"];
const HUES = Object.keys(RX).filter((n) => !GRAYS.includes(n));
const hueGap = (a, b) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));
// 시드 → 12단계: 가까운 두 스케일을 섞고 색상을 시드에 맞춘다
function scale(seed, mode) {
    const [sL, sC, sH] = lch(seed);
    if (sC < 0.03)
        return RX.gray[mode];
    const near = HUES.map((n) => {
        let best = 1e9;
        for (const x of RX[n][mode])
            best = Math.min(best, distance(seed, x));
        return [n, best];
    }).sort((a, b) => a[1] - b[1]);
    const [A, B] = near;
    const t = A[1] + B[1] === 0 ? 0 : A[1] / (A[1] + B[1]);
    const mix = RX[A[0]][mode].map((x, i) => {
        const p = lab(x);
        const q = lab(RX[B[0]][mode][i]);
        const r = p.map((v, k) => v + (q[k] - v) * t);
        return [r[0], Math.hypot(r[1], r[2])];
    });
    let bi = 0;
    let bd = 1e9;
    mix.forEach(([L, C], i) => {
        const d = Math.abs(L - sL) + Math.abs(C - sC);
        if (i > 5 && d < bd) {
            bd = d;
            bi = i;
        }
    });
    const ratio = mix[bi][1] ? sC / mix[bi][1] : 1;
    return mix.map(([L, C]) => hex(L, Math.min(sC * 1.5, C * ratio), sH));
}
// 중립 12단계: 밝기는 gray, 채도는 시드 색상에 가까운 물든 회색 둘, 색상은 시드
function neutral(seed, mode) {
    const [, sC, sH] = lch(seed);
    if (sC < 0.03)
        return [...RX.gray[mode]];
    const T = GRAYS.slice(1).map((n) => ({
        h: lch(RX[n].light[8])[2],
        s: RX[n][mode].map((x) => lch(x)[1]),
    }));
    const o = T.map((x, i) => [hueGap(x.h, sH), i])
        .sort((a, b) => a[0] - b[0])
        .slice(0, 2);
    const z = o[0][0] + o[1][0] || 1;
    const w = T.map(() => 0);
    w[o[0][1]] = o[1][0] / z;
    w[o[1][1]] += o[0][0] / z;
    return RX.gray[mode].map((x, i) => hex(lch(x)[0], T.reduce((a, t, k) => a + t.s[i] * w[k], 0), sH));
}
// 시맨틱 색 — 대런 값 + 팔레트 판정(색각 거리 8): [채움, 채움 글, 소프트 배경, 소프트 글]
const STATUS = {
    light: {
        success: ["#1d7744", "#ffffff", "#dcf7e8", "#1d7744"],
        warning: ["#f5a524", "#18181b", "#fef2de", "#8f662b"],
        danger: ["#c51e21", "#fcfcfc", "#f6ddde", "#9e1a16"],
    },
    dark: {
        success: ["#6fd59a", "#111214", "#1d3522", "#6fd59a"],
        warning: ["#f7b750", "#18181b", "#383320", "#f2c46b"],
        danger: ["#ff7b72", "#060607", "#402f27", "#ff9a92"],
    },
};
const KIND = { success: "성공", warning: "주의", danger: "위험" };
// 포인트 색(HCT): 대런 #5d811e = 채도 52 · 톤 50, 다크 #3b4d23 = 28 · 30. R12 톤은 26보다 어둡지 않음
function point(seed, off) {
    const [h, c, t] = hct(seed);
    let T = Math.max(off.has("R12") ? 0 : 26, Math.min(t, 50));
    let light = fromHct(h, Math.min(c, 52), T);
    while (contrast(WHITE, light) < 4.6)
        light = fromHct(h, Math.min(c, 52), (T -= 0.25));
    return [light, fromHct(h, Math.min(c * 0.54, 28), 30)];
}
export function generate(seed0, mode, off = new Set()) {
    const own = core(seed0, mode, off);
    // 반전 패널은 같은 테마의 반대 모드 역할에서 고른다(inverse.ts)
    const other = core(seed0, mode === "dark" ? "light" : "dark", off);
    Object.assign(own.roles, inverseRoles(mode, own.roles, other.roles));
    return {
        roles: own.roles,
        notes: own.notes,
        problems: measure(own.roles, mode, own.ctx),
    };
}
function core(seed0, mode, off) {
    const dark = mode === "dark";
    const pt = lch(seed0)[1] < 0.03 ? null : point(seed0, off);
    const seed = pt ? pt[0] : seed0;
    const A = scale(seed, mode);
    const N = neutral(seed, mode);
    const [, sC, sH] = lch(seed);
    const gray = sC < 0.03;
    const notes = [];
    const R = {};
    const set = (k, v) => {
        R[k] = v;
    };
    // R11 검정과 흰색을 누그러뜨림 — 잉크 색은 포인트 톤 26 · 본문 톤 18, 다크 0.85 · 0.89. 다른 색의 다크 본문은 0.913
    let inkPoint = N[11];
    if (gray) {
        inkPoint = dark ? hex(0.85, 0, 0) : fromHct(0, 0, 26);
        N[11] = dark ? hex(0.89, 0, 0) : fromHct(0, 0, 18);
        notes.push("R11 잉크 색의 검정과 흰색을 누그러뜨림");
    }
    else if (dark) {
        const [, c, h] = lch(N[11]);
        N[11] = hex(0.913, Math.max(c, 0.012), h);
    }
    // 바탕(연한 밴드)
    let page = A[1];
    let card = dark ? N[1] : WHITE;
    if (!gray) {
        const warm = dark && sH > 35 && sH < 115 && !off.has("R7");
        const c = warm ? 0.005 : Math.min(0.014, sC);
        if (warm)
            notes.push("R7 다크 바탕의 기운을 줄임(올리브로 탁해지는 색상)");
        // R4 바탕의 밝기와 물든 정도를 색상과 상관없이 같게
        page = dark
            ? hex(0.187, c * 0.85, sH)
            : hex(0.982, Math.min(0.009, sC * 0.5), sH);
        card = dark ? hex(0.235, c, sH) : WHITE;
        // R9 표 헤더 · 사진 자리 표시자 · 선도 패널과 같은 기운
        if (!warm)
            for (let i = 0; i < 8; i++) {
                const [l, k] = lch(N[i]);
                N[i] = hex(l, Math.max(k, dark ? c : lch(page)[1] * 0.6), sH);
            }
        else
            for (let i = 0; i < 9; i++) {
                const [l, k] = lch(N[i]);
                N[i] = hex(l, Math.min(k, 0.006), sH);
            }
    }
    if (gray)
        page = A[0];
    set("background", page);
    set("page", page);
    set("band-bg", dark ? card : page);
    set("surface", card);
    set("overlay", dark ? N[2] : WHITE);
    const sec = distance(N[2], page) < 1.5 ? N[3] : N[2];
    for (const k of ["surface-secondary", "band", "panel"])
        set(k, sec);
    set("surface-tertiary", N[3]);
    set("default", dark ? N[3] : N[2]);
    set("default-soft", N[3]);
    set("segment", dark ? N[5] : WHITE);
    for (const k of [
        "foreground",
        "default-foreground",
        "default-soft-foreground",
        "field-foreground",
        "nav-foreground",
        "th-foreground",
    ])
        set(k, N[11]);
    set("border", N[5]);
    set("chrome-line", N[5]);
    set("control-line", dark ? N[6] : N[5]);
    set("separator", N[4]);
    set("field-background", card);
    set("field-border", until(N[8], [card, page], 3.05, dark));
    set("control-bg", card);
    // R13 다크 outline 버튼의 선
    if (dark && !off.has("R13"))
        set("control-line", until(R["control-line"], [card, page], 2.2, true));
    // 상태 색 — R9 물든 회색 + R3 놓이는 바탕 모두와 갈릴 때까지 한 단계씩
    const gr = gray
        ? RX.gray[mode]
        : N.map((x) => {
            const [l, c] = lch(x);
            return hex(l, Math.max(c, dark ? lch(card)[1] : lch(page)[1] * 0.6), sH);
        });
    const pick = (from, grounds, min) => {
        if (off.has("R3"))
            return gr[from];
        for (let i = from; i < 9; i++)
            if (grounds.every((g) => distance(gr[i], g) >= min))
                return gr[i];
        return gr[8];
    };
    set("press", pick(dark ? 2 : 1, [page], 1.2));
    set("sel", pick(dark ? 3 : 2, [page, card], 2));
    set("hover", pick(dark ? 3 : 2, [page, card, sec], 2));
    set("row-hover", pick(dark ? 2 : 1, [card], 1.2));
    set("press-border", gr[4]);
    set("sel-border", gr[10]);
    set("lite", gr[5]);
    // 글
    set("muted", until(N[10], [page, card, sec, R.sel], 4.6, dark));
    set("field-placeholder", R.muted);
    set("nav-icon", R.muted);
    // 채움
    let fill;
    let on;
    if (pt) {
        fill = dark ? pt[1] : pt[0];
        on = dark ? until(hex(0.913, 0.04, sH), [fill], 4.6, true) : WHITE;
    }
    else if (dark) {
        fill = N[6];
        on = N[11];
    }
    else {
        fill = until(inkPoint, [WHITE], 4.6);
        on = WHITE;
    }
    const [fL, fC, fH] = lch(fill);
    const hv = hex(fL + (dark || gray ? 0.05 : -0.05), fC, fH);
    set("action", fill);
    set("action-foreground", on);
    set("action-hover", contrast(hv, on) >= 4.5
        ? hv
        : hex(fL + (contrast(WHITE, on) > contrast("#000000", on) ? 0.05 : -0.05), fC, fH));
    // 강조 글 · 소프트 배경(R10 채도 · R8 형광빛)
    const calm = (x) => {
        if (off.has("R10"))
            return x;
        const [l, c, h] = lch(x);
        return hex(l, Math.min(c, dark ? 0.045 : 0.035), h);
    };
    let soft = calm(A[2]);
    let accentInk = inkPoint;
    if (!gray) {
        const [l, c, h] = lch(A[10]);
        accentInk = A[10];
        if (dark && c > 0.12 && !off.has("R8")) {
            notes.push("R8 다크 강조 글의 채도를 0.12로 낮춤(형광빛)");
            accentInk = hex(l, 0.12, h);
        }
    }
    const ink = until(accentInk, [page, card, R.sel, soft], 4.6, dark);
    if (gray)
        soft = N[3];
    set("link", ink);
    set("accent", dark ? ink : fill);
    set("accent-foreground", dark ? page : WHITE);
    set("accent-hover", dark
        ? gray
            ? N[11]
            : A[11]
        : hex(lch(R.accent)[0] - 0.05, lch(R.accent)[1], sH));
    set("focus", until(R.accent, [page, card], 3.05, dark));
    set("accent-soft", soft);
    set("accent-soft-foreground", ink);
    set("accent-soft-hover", A[3]);
    set("nav-active", soft);
    // 시맨틱 색 — R2 강조와 삭제 채움색이 가까우면 삭제 채움색만 짙게
    const S = structuredClone(STATUS[mode]);
    let dangerFill = S.danger[0];
    let dangerOn = S.danger[1];
    if (distance(fill, S.danger[0]) < 10 && !off.has("R2")) {
        let best = S.danger[0];
        const [dL, dC, dH] = lch(S.danger[0]);
        const steps = dark
            ? [
                [-0.22, 1.1],
                [-0.26, 1],
                [-0.3, 1],
            ]
            : [
                [-0.1, 0.9],
                [-0.14, 0.9],
                [-0.17, 0.9],
                [-0.2, 0.9],
            ];
        for (const [l, c] of steps) {
            best = hex(dL + l, dC * c, dH);
            if (distance(fill, best) >= 10)
                break;
        }
        dangerFill = best;
        dangerOn = contrast("#ffffff", best) >= 4.5 ? "#ffffff" : "#18181b";
        notes.push("R2 삭제 버튼의 채움색을 강조와 10 이상 구별되게 짙게(오류 선 · 오류 글은 그대로)");
    }
    const kinds = Object.keys(KIND);
    for (const k of kinds) {
        S[k][3] = until(S[k][3], [page, card, S[k][2]], 4.6, dark);
        set(k, S[k][0]);
        set(`${k}-foreground`, S[k][1]);
        set(`${k}-soft`, S[k][2]);
        set(`${k}-soft-foreground`, S[k][3]);
    }
    const [gl, gc, gh] = lch(dangerFill);
    set("danger-fill", dangerFill);
    set("danger-fill-foreground", dangerOn);
    set("danger-fill-hover", hex(gl + (dangerOn === "#ffffff" || dangerOn === "#fcfcfc" ? -0.05 : 0.04), gc, gh));
    // 진행 · 안내 — 강조를 빌리되(3A) R6 성공 · 주의 · 위험과 겹치면 파랑
    let infoSoft = soft;
    let infoInk = ink;
    const clash = kinds.filter((k) => distance(ink, S[k][3]) < 10 || distance(ink, S[k][3], "d") < 5);
    if ((clash.length || gray) && !off.has("R6")) {
        infoSoft = calm(RX.blue[mode][2]);
        const [bh, bc, bt] = hct(RX.blue[mode][10]);
        infoInk = until(fromHct(bh, Math.min(bc, dark ? 40 : 52), bt), [infoSoft, card, page], 4.6, dark);
        notes.push(gray
            ? "R6 잉크 색은 진행 · 안내를 파랑으로"
            : `R6 강조가 ${clash.map((k) => KIND[k]).join(" · ")}에 가까워 진행 · 안내를 파랑으로`);
    }
    set("info-soft", infoSoft);
    set("info-foreground", infoInk);
    // 명세 01의 역할 가운데 승인 코드에 없던 셋(05 50-12) — 빈 화면 점선은 중립 9단계, 다이얼로그 뒤와 오버레이 그림자(한 세트)는 HeroUI 3.2.6 값 — 데모가 그 값이었다
    set("empty-border", N[8]);
    set("backdrop", dark ? "rgb(0 0 0 / 0.6)" : "rgb(0 0 0 / 0.5)");
    set("overlay-shadow", dark
        ? "0 0 1px 0 rgba(255, 255, 255, 0.3) inset"
        : "0 2px 8px 0 rgba(0, 0, 0, 0.06), 0 -6px 12px 0 rgba(0, 0, 0, 0.03), 0 14px 28px 0 rgba(0, 0, 0, 0.08)");
    // 89 시드 색 자리 표시자 여섯 쌍 — 시드와 상관없는 고정 값(placeholder.ts)
    for (const [k, v] of Object.entries(placeholderRoles(mode)))
        set(k, v);
    return { roles: R, notes, ctx: { gray, sH, seed } };
}
/** 역할 한 세트를 검사해 어색한 곳을 모은다 — 뽑은 테마 · 오버라이드한 테마 · 프리셋 테마가 같은 검사를 거친다 */
export function measure(R, mode, ctx) {
    const P = [];
    const dark = mode === "dark";
    const { page, surface: card } = R;
    const fill = R.action;
    const ink = R.link;
    const warm = ctx ? !ctx.gray && ctx.sH > 35 && ctx.sH < 115 : false;
    if (ctx) {
        if (distance(fill, R["danger-fill"]) < 10)
            P.push([
                "뜻이 겹침",
                `primary 버튼과 삭제 버튼의 거리 ${distance(fill, R["danger-fill"]).toFixed(1)}`,
            ]);
        for (const [k, ko] of Object.entries(KIND)) {
            const n = distance(R["info-foreground"], R[`${k}-soft-foreground`]);
            const d = distance(R["info-foreground"], R[`${k}-soft-foreground`], "d");
            if (n < 10 || d < 5)
                P.push([
                    "뜻이 겹침",
                    `진행 배지와 ${ko} 배지의 거리 ${n.toFixed(1)} · 제2색각 ${d.toFixed(1)}`,
                ]);
        }
    }
    const apart = [
        ["hover", "page", "올린 색과 페이지 바탕", 2],
        ["hover", "surface", "올린 색과 패널", 2],
        ["hover", "surface-secondary", "올린 색과 보조 서피스", 2],
        ["sel", "page", "선택한 항목과 페이지 바탕", 2],
        ["press", "page", "누르는 카드와 페이지 바탕", 1.2],
        ["surface-secondary", "page", "표 헤더와 페이지 바탕", 1.5],
    ];
    for (const [k, g, t, m] of apart)
        if (distance(R[k], R[g]) < m)
            P.push(["바탕에 묻힘", `${t} ${distance(R[k], R[g]).toFixed(1)}`]);
    if (dark && contrast(R["control-line"], card) < 2.15)
        P.push([
            "바탕에 묻힘",
            `다크 outline 버튼의 선 ${contrast(R["control-line"], card).toFixed(2)}`,
        ]);
    if (ctx) {
        if (!dark && hct(fill)[2] < 19)
            P.push(["너무 셈", `버튼이 거의 검정(톤 ${hct(fill)[2].toFixed(0)})`]);
        if (distance(ink, R.foreground) < 2)
            P.push([
                "너무 셈",
                `링크와 본문이 같은 색(거리 ${distance(ink, R.foreground).toFixed(1)})`,
            ]);
        if (dark && lch(R.foreground)[0] > 0.925)
            P.push([
                "너무 셈",
                `다크 본문이 너무 밝음(${lch(R.foreground)[0].toFixed(2)})`,
            ]);
        const pc = ctx.gray ? 0 : lch(page)[1];
        if (!dark && pc > 0.0125)
            P.push(["바탕이 진함", `페이지 바탕 채도 ${pc.toFixed(3)}`]);
        if (dark && pc > 0.02)
            P.push(["바탕이 진함", `페이지 바탕 채도 ${pc.toFixed(3)}`]);
        if (dark && warm && pc > 0.008)
            P.push([
                "탁함",
                `다크 바탕이 올리브 · 갈색으로 탁함(채도 ${pc.toFixed(3)})`,
            ]);
        if (dark && lch(ink)[1] > 0.13)
            P.push(["형광빛", `다크 링크 채도 ${lch(ink)[1].toFixed(2)}`]);
        for (const [k, n] of [
            ["sel", "선택한 행"],
            ["press", "누르는 카드"],
            ["surface-secondary", "표 헤더"],
        ]) {
            const a = lch(R[k]);
            const b = lch(card === WHITE ? page : card);
            if (!ctx.gray && Math.abs(a[1] - b[1]) > 0.0075)
                P.push([
                    "회색만 떠 보임",
                    `${n}의 회색에 바탕의 기운이 없음(채도 차 ${Math.abs(a[1] - b[1]).toFixed(3)})`,
                ]);
        }
        if (dark && distance(fill, card) < 13)
            P.push([
                "버튼이 묻힘",
                `다크 버튼과 패널 ${distance(fill, card).toFixed(1)}`,
            ]);
        if (dark && distance(card, page) < 3.5)
            P.push([
                "서피스가 구별되지 않음",
                `패널과 페이지 바탕 ${distance(card, page).toFixed(1)}`,
            ]);
    }
    const ratios = [
        ["foreground", "page", "본문", 4.5],
        ["muted", "page", "보조 글", 4.5],
        ["muted", "sel", "보조 글(선택한 행)", 4.5],
        ["link", "page", "링크", 4.5],
        ["link", "sel", "링크(선택한 행)", 4.5],
        ["action-foreground", "action", "버튼 글", 4.5],
        ["action-foreground", "action-hover", "버튼 글(올림)", 4.5],
        ["accent-soft-foreground", "accent-soft", "옅은 강조 글", 4.5],
        ["info-foreground", "info-soft", "진행 글", 4.5],
        ["danger-fill-foreground", "danger-fill", "삭제 버튼 글", 4.5],
        ["danger-fill-foreground", "danger-fill-hover", "삭제 버튼 글(올림)", 4.5],
        ["danger", "page", "오류 칸 선", 3],
        ["success-soft-foreground", "success-soft", "성공 글", 4.5],
        ["warning-soft-foreground", "warning-soft", "주의 글", 4.5],
        ["danger-soft-foreground", "danger-soft", "위험 글", 4.5],
        ["success-soft-foreground", "page", "성공 글(페이지 바탕)", 4.5],
        ["warning-soft-foreground", "page", "주의 글(페이지 바탕)", 4.5],
        ["danger-soft-foreground", "page", "위험 글(페이지 바탕)", 4.5],
        ["field-border", "surface", "입력 칸 선", 3],
        // 꺼진 스위치 트랙 · 고른 탭 칸 선도 field-border — 페이지 바탕 위에도 놓인다(WCAG 1.4.11)
        ["field-border", "page", "입력 칸 선(페이지 바탕)", 3],
        ["muted", "default", "고른 탭 칸 선(탭 목록 바탕)", 3],
        ["focus", "page", "포커스 링", 3],
        // 반전 패널(inverse.ts) — 패널 위 글 · 보조 글 · 링크 4.5 · 포커스 3
        ["inverse-foreground", "inverse", "반전 서피스 글", 4.5],
        ["inverse-muted", "inverse", "반전 서피스 보조 글", 4.5],
        ["inverse-link", "inverse", "반전 서피스 링크", 4.5],
        ["inverse-focus", "inverse", "반전 서피스 포커스 링", 3],
    ];
    for (const [f, b, t, m] of ratios) {
        const x = contrast(R[f], R[b]);
        if (x < m)
            P.push(["대비", `${t} ${x.toFixed(2)}`]);
    }
    // 꺼진 스위치는 field-border 트랙 위 흰 손잡이(HeroUI 손잡이 bg-white) — 손잡이 위치가 상태라 3:1
    if (contrast(WHITE, R["field-border"]) < 3)
        P.push([
            "대비",
            `스위치 손잡이와 꺼진 트랙 ${contrast(WHITE, R["field-border"]).toFixed(2)}`,
        ]);
    return P;
}
/** 테스트와 데모에 쓰는 시드 15종(팔레트 판정 화면과 같다) */
export const SEEDS = [
    ["빨강", RX.red.light[8]],
    ["주황", RX.orange.light[8]],
    ["호박", RX.amber.light[8]],
    ["노랑", RX.yellow.light[8]],
    ["라임", RX.lime.light[8]],
    ["연두(대런)", "#5d811e"],
    ["초록", RX.green.light[8]],
    ["청록(크리돔부)", "#0a7376"],
    ["하늘", RX.sky.light[8]],
    ["파랑", RX.blue.light[8]],
    ["남색", RX.indigo.light[8]],
    ["보라", RX.violet.light[8]],
    ["분홍", RX.pink.light[8]],
    ["갈색", RX.brown.light[8]],
    ["잉크 색", "#202020"],
];
