// kriedombu-ui/testing — 렌더 검사 도우미. 앱의 Playwright 테스트 · `kriedombu-ui render`가 그린 페이지(DOM)에서 검사한다.
// 정적 린트가 못 보는 것(컴포넌트 경계를 넘는 겹침 · 페이지 전체의 수)을 본다 — 보고서 「에이전트 화면 컴포지션 안정화」 「지키게 하는 장치」:
//   ① 서피스 안 서피스 0 — 컴포넌트가 내는 data-slot으로(`[data-slot=panel] [data-slot=panel]` 패턴 · 공개 사례가 없어 직접 만듦 — 보고서 추론) + 계산 스타일로 본 직접 만든 카드
//   ② 주요 액션 수 상한 — NVIDIA Elements no-excessive-primary-actions(페이지마다 2) · 열린 다이얼로그는 따로 센다
//   ③ radius 값 하나 — 서피스(kui 서피스 · 직접 만든 카드)의 계산된 radius 값이 한 가지
//   ④ 글꼴 — Pretendard가 실제로 로드되었는가(document.fonts) · body 글꼴의 첫 이름이 그것인가
//   ⑤ 위치 — 컴포지션 필드(components/lint/assembly-fields.ts)의 allowedIn · mustNotContain: 템플릿이 놓일 셸 · 템플릿 안의 템플릿 0
//   ⑥ 상위 이동 하나 — 보이는 현재 위치(breadcrumb)와 헤더 상위 링크(page-parent)가 한 페이지에 함께 있으면 위반(규칙 4.7 ·
//      Fluent 2 · Primer: 상위 이동 수단은 맥락마다 하나). 문서 템플릿 앱 바의 뒤로(document-back)는 세지 않는다(작업 화면의 따로 된 이동)
//   ⑦ 액션 바 아이콘 — 헤더 액션 슬롯(page-actions) 한 줄에서 글 앞 아이콘이 있는 버튼과 없는 버튼을 섞지 않음(
//      Carbon Button 「showing an icon for each button in a button group or showing no icons」). 「더보기」(page-more — 글 + 꺾쇠)는 세지 않는다
//   ⑧ 상품 사진 비율 하나 — 한 페이지에 보이는 세로 상품 카드(product-card · data-orientation vertical)의 이미지 영역 비율(data-ratio)이 한 가지(기초 5
//      「사진 비율은 한 화면에서 하나」). 형은 그리드 하나 = 비율 하나(CardGrid photoRatio)까지만 지킨다 —
//      그리드가 둘이거나 그리드 밖 카드(ratio)가 섞이면 여기서 검사한다. 가로 variant(가로 카드의 썸네일)는 이미지 영역을 비율로 고르지 않아 세지 않는다
//   ⑨ 크기 0인 그림 — 보이는(checkVisibility) 이미지 영역(Photo 루트 data-slot="photo" · 사진 관리 항목 data-photo)의 너비 또는 높이가 1px 아래(
//      웹 d-l1 상세: 세로 flex 패널 안 `mx-auto max-w-36` 래퍼가 교차축 auto 여백이라 내용 너비 0으로 줄고, 제 너비가 없는 이미지 영역이 0×0 → 빈 막대) ·
//      크기 0인 컨테이너 — 보이는 크기 컨테인먼트 컨테이너(계산된 container-type이 inline-size · size — Panel 등 컴포넌트 루트)에 글이나 자식이 있는데 내용 상자 너비(size면
//      높이도)이 1px 아래(웹 d-l3 신청 영역: 크기 컨테인먼트는 제 내용으로 너비를 정하지 않아 — CSS Containment 3 「size containment」 — 내용 너비
//      래퍼(self-start · items-start · w-fit) 안에서 여백만 남고 글이 한 자씩 세로로 섬). 이미지 영역 · 이미 걸린 컨테이너 안쪽은 다시 세지 않는다
//   ⑩ 잘린 글 — 글이 보이다 만다: 글 줄이 잘라 내는(overflow hidden · clip) 조상 상자에 걸쳐 일부만 보이면 위반(웹 /kit/placeholder 16:9
//      플레이스홀더 글이 이미지 영역 밖으로 나가 줄 중간이 잘림). 줄의 세로 끝은 줄 높이(line-height)로 측정한다(글자 상자가 줄 높이보다 큰 만큼은 잘림이 아님) ·
//      임계값 1px. 스크롤 컨테이너(overflow auto · scroll — 그 축은 내려 보면 보임) · position: fixed 바깥 · 화면 읽기 전용 숨김(clip · clip-path · 1px 상자)은
//      검사하지 않는다. 말줄임(text-overflow: ellipsis · -webkit-line-clamp)으로 접힌 요소는 그 상자 안의 접힘이라 그 요소의 내용 상자를 조상에 대고 측정한다.
//      줄이 모두 가려진 것(슬라이드 컨테이너 밖 슬라이드 · 닫힌 접힘)은 보이지 않는 것으로 세지 않는다 — 주요 액션 ②의 clippedOut과 같은 판단(Playwright 공개 문서에
//      「잘린 글」 단언이 없어 직접 만듦 — Range.getClientRects로 줄 상자를 측정함)
// transform — transform은 레이아웃을 바꾸지 않고 그림만 옮긴다(CSS Transforms 1 §3 「does not affect the flow」). getBoundingClientRect ·
//   Range.getClientRects는 조상의 transform을 얹은 화면 좌표(기울면 축 맞춘 큰 상자)이고 offset* 계열은 transform을 뺀 레이아웃 값이다(CSSOM View).
//   그래서 측정하는 동안 페이지의 transform(transform · translate · rotate · scale)을 모두 끄고(인라인 !important · transition none — 끝나면 그대로 되돌림)
//   상자 좌표를 레이아웃 좌표로 측정한다: 크기(①의 필 · ⑨)는 그대로, 잘라 냄(② 잘린 버튼 · ⑩)은 자르는 상자의 좌표계에서 — 글(버튼)과 자르는 상자
//   사이(자르는 상자는 빼고)의 transform만 행렬로 다시 얹는다(CSS Transforms 2 §6 순서 — origin → translate → rotate → scale → transform → −origin).
//   자르는 상자 자신이나 그 위의 transform은 글과 상자를 함께 옮기므로 잘림을 바꾸지 않는다 — 기운 표지 안 글은 통과, 기운 상자 안 진짜 넘친 글은 위반
// 서피스 · 슬롯 이름 · 위치 규칙은 린트 · 컴포지션 측정 스크립트 · 컴포넌트 매니페스트와 같은 데이터(components/lint/assembly-fields.ts → assembly.ts · kui-names.json)
import { CONTROL_TAGS, NESTING_ALLOWED, NOT_SURFACE } from "../lint/assembly.js";
import { KUI_OVERLAYS, KUI_PLACEMENT, KUI_SURFACES } from "../lint/data.js";
// 브라우저에서 도는 몸 — 바깥 이름을 부르지 않는다(Playwright가 글로 옮겨 보냄)
async function inPage(arg) {
    // 글꼴은 먼저 기다린다 — 아래 잼은 transform을 끈 채 기다림 없이 한 번에 돈다(끈 모습이 그려질 틈이 없게)
    if (arg.font !== false)
        await document.fonts.ready;
    const slotSurface = new Set(Object.values(arg.surfaces));
    const px = (v) => parseFloat(v) || 0;
    const tfs = new Map();
    /** 괄호 밖 빈칸으로 나눔 — 계산 값 「calc(-50% + 4px) 0px」 */
    const words = (v) => {
        const out = [];
        let depth = 0;
        let cur = "";
        for (const ch of v.trim()) {
            if (ch === "(")
                depth++;
            if (ch === ")")
                depth--;
            if (ch === " " && !depth) {
                if (cur)
                    out.push(cur);
                cur = "";
            }
            else
                cur += ch;
        }
        if (cur)
            out.push(cur);
        return out;
    };
    const AXIS = { x: "X", y: "Y", z: "Z" };
    for (const el of [
        document.documentElement,
        document.body,
        ...document.body.querySelectorAll("*"),
    ]) {
        // svg 안쪽 도형은 검사하지 않는다(⑩도 svg 글을 건너뜀)
        if (!(el instanceof HTMLElement) && el.localName !== "svg")
            continue;
        const cs = getComputedStyle(el);
        if (cs.transform === "none" &&
            cs.translate === "none" &&
            cs.rotate === "none" &&
            cs.scale === "none")
            continue;
        // 계산 값의 퍼센트(translate: -50%)는 transform 함수로 옮겨 적으면 브라우저가 상자에 대어 행렬로 푼다
        const list = [];
        const t = cs.translate === "none" ? [] : words(cs.translate);
        if (t.length)
            list.push(`translate3d(${[...t, "0px", "0px"].slice(0, 3)})`);
        const r = cs.rotate === "none" ? [] : words(cs.rotate);
        if (r.length === 1)
            list.push(`rotate(${r[0]})`);
        else if (r.length === 2)
            list.push(`rotate${AXIS[r[0]] ?? "Z"}(${r[1]})`);
        else if (r.length === 4)
            list.push(`rotate3d(${r})`);
        const s = cs.scale === "none" ? [] : words(cs.scale);
        if (s.length)
            list.push(`scale3d(${[...s, s.length === 1 ? s[0] : "1", "1"].slice(0, 3)})`);
        if (cs.transform !== "none")
            list.push(cs.transform);
        const o = words(cs.transformOrigin);
        const e = el;
        tfs.set(e, {
            m: new DOMMatrix(),
            ox: px(o[0] ?? ""),
            oy: px(o[1] ?? ""),
            style: e.getAttribute("style"),
        });
        e.style.setProperty("transition", "none", "important");
        for (const k of ["translate", "rotate", "scale"])
            e.style.setProperty(k, "none", "important");
        e.style.setProperty("transform", list.join(" ") || "none", "important");
    }
    for (const [e, t] of tfs) {
        const m = getComputedStyle(e).transform;
        t.m = new DOMMatrix(m === "none" ? undefined : m);
    }
    for (const e of tfs.keys())
        e.style.setProperty("transform", "none", "important");
    /** 되돌림 — transform을 먼저 원래대로(transition은 none인 채 스타일을 다시 계산 → 옮김 효과 없음) 뒤 인라인 스타일을 그대로 */
    const restore = () => {
        for (const [e, t] of tfs) {
            if (t.style === null)
                e.removeAttribute("style");
            else
                e.setAttribute("style", t.style);
            e.style.setProperty("transition", "none", "important");
        }
        for (const e of tfs.keys())
            void getComputedStyle(e).transform;
        for (const [e, t] of tfs)
            if (t.style === null)
                e.removeAttribute("style");
            else
                e.setAttribute("style", t.style);
    };
    /** 요소와 조상 가운데 transform이 있던 것 — 안쪽부터 */
    const tchain = (el) => {
        const out = [];
        for (let x = el; x; x = x.parentElement)
            if (tfs.has(x))
                out.push(x);
        return out;
    };
    /** 레이아웃 상자를 자르는 상자 frame의 좌표계로 — 둘 사이(frame은 빼고)의 transform을 안쪽부터 얹은 네 radius의 축 맞춘 상자.
     *  네 radius가 모두 frame 안이면 기운 상자도 안이다(볼록) — 넘침 판정은 그대로 맞다 */
    const toFrame = (box, chain, frame) => {
        const on = chain.filter((x) => x !== frame && frame.contains(x));
        if (!on.length)
            return box;
        const pts = [
            [box.l, box.t],
            [box.r, box.t],
            [box.l, box.b],
            [box.r, box.b],
        ].map(([x0, y0]) => {
            let [x, y] = [x0, y0];
            for (const el of on) {
                const t = tfs.get(el);
                const a = el.getBoundingClientRect();
                const [cx, cy] = [a.left + t.ox, a.top + t.oy];
                const q = t.m.transformPoint(new DOMPoint(x - cx, y - cy));
                [x, y] = [cx + q.x / (q.w || 1), cy + q.y / (q.w || 1)];
            }
            return [x, y];
        });
        const xs = pts.map((p) => p[0]);
        const ys = pts.map((p) => p[1]);
        return {
            ...box,
            l: Math.min(...xs),
            t: Math.min(...ys),
            r: Math.max(...xs),
            b: Math.max(...ys),
        };
    };
    try {
        const shown = (el) => el.getClientRects().length > 0 &&
            getComputedStyle(el).visibility !== "hidden";
        /** 상자를 그리는가 — 보이는 테두리 · 그림자 · 배경 중 하나. 서피스 이름의 컴포넌트이라도 상자를 그리지 않는 래퍼(filter-panel · list-panel ·
         *  choice-card 그룹 · stat-tiles 그리드)는 서피스가 아니다 — 상자는 안쪽 항목이 그린다(샘플 화면 대조 2026-12-03) */
        const drawsBox = (cs) => ["top", "right", "bottom", "left"].some((s) => px(cs.getPropertyValue(`border-${s}-width`)) > 0 &&
            cs.getPropertyValue(`border-${s}-style`) !== "none") ||
            cs.boxShadow !== "none" ||
            !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(cs.backgroundColor);
        const kuiSurface = (el) => {
            const slot = el.getAttribute("data-slot");
            if (!slot || !slotSurface.has(slot))
                return false;
            const not = arg.notSurface[slot];
            if (not &&
                Object.entries(not).every(([k, v]) => el.getAttribute(`data-${k}`) === v))
                return false;
            return drawsBox(getComputedStyle(el));
        };
        const CONTROL_ROLES = "[role=button],[role=switch],[role=checkbox],[role=radio],[role=tab],[role=option],[role=combobox],[role=slider],[role=textbox],[role=spinbutton]";
        /** 직접 만든 카드 · 필 — 슬롯 이름이 없는 요소가 둥근 radius + (테두리 또는 그림자) + 안쪽 여백. 서피스가 아닌 kui 컴포넌트 안쪽은 컴포넌트의 것이라 뺀다 */
        const handSurface = (el) => {
            if (el.hasAttribute("data-slot"))
                return null;
            if (arg.controls.includes(el.localName) || el.matches(CONTROL_ROLES))
                return null;
            const cs = getComputedStyle(el);
            const r = px(cs.borderTopLeftRadius);
            if (!r)
                return null;
            const pad = px(cs.paddingTop) +
                px(cs.paddingRight) +
                px(cs.paddingBottom) +
                px(cs.paddingLeft) >
                0;
            const border = ["top", "right", "bottom", "left"].some((s) => px(cs.getPropertyValue(`border-${s}-width`)) > 0 &&
                cs.getPropertyValue(`border-${s}-style`) !== "none") || cs.boxShadow !== "none";
            if (!pad || !border)
                return null;
            const owner = el.parentElement?.closest("[data-slot]");
            if (owner && !kuiSurface(owner))
                return null;
            return r >= el.getBoundingClientRect().height / 2 - 0.5 ? "필" : "카드";
        };
        const overlaySlot = new Set(arg.overlays);
        const label = (el) => kuiSurface(el) || overlaySlot.has(el.getAttribute("data-slot") ?? "")
            ? el.getAttribute("data-slot")
            : `손(${el.localName})`;
        const surfaces = [];
        for (const el of document.body.querySelectorAll("*"))
            if (shown(el) && (kuiSurface(el) || handSurface(el) === "카드"))
                surfaces.push(el);
        // 창 · 드로어는 바깥으로만 — 안에 둔 서피스는 「창 › 서피스」(KUI_OVERLAYS · assembly.ts OVERLAY_SURFACES)
        const overlayEls = [
            ...document.body.querySelectorAll(arg.overlays.map((s) => `[data-slot="${s}"]`).join(",") || ":not(*)"),
        ].filter(shown);
        const set = new Set([...surfaces, ...overlayEls]);
        const violations = [];
        const nested = [];
        for (const el of surfaces) {
            let up = el.parentElement;
            while (up && !set.has(up))
                up = up.parentElement;
            if (!up)
                continue;
            const pair = `${label(up)} › ${label(el)}`;
            if (!arg.allow.includes(pair))
                nested.push(pair);
        }
        if (nested.length)
            violations.push(`서피스 안 서피스 ${nested.length} — ${[...new Set(nested)].join(" · ")}. 안쪽을 플랫 배치(Stack · Row · DetailList)로 바꾸거나 바깥 서피스를 제거합니다`);
        const radii = {};
        for (const el of surfaces) {
            const r = `${Math.round(px(getComputedStyle(el).borderTopLeftRadius) * 10) / 10}px`;
            radii[r] ??= label(el);
        }
        if (Object.keys(radii).length > 1)
            violations.push(`서피스 radius 값 ${Object.keys(radii).length}가지 — ${Object.entries(radii)
                .map(([r, w]) => `${r}(${w})`)
                .join(" · ")}. 직접 만든 카드를 kui 서피스 컴포넌트로 바꾸면 radius는 시스템(data-radius) 하나가 됩니다`);
        // kui Button은 variant와 상관없이 HeroUI 클래스 button--primary를 단다 — data-variant가 있으면 그것만 본다(샘플 화면 대조 2026-12-03).
        // 클래스는 data-variant가 없는 버튼(HeroUI를 바로 쓴 것)에만
        // 잘려 안 보이는 버튼은 세지 않는다 — overflow가 visible이 아닌 조상(스크롤 컨테이너 · 잘라 냄)의 보이는 상자와 겹치는 곳이 1px 아래면 안 보임.
        // 한 장씩 보이는 Rail itemSize="full" 배너는 항목을 모두 DOM에 둔다 — 슬라이드마다 primary를 다 세면 화면에 하나뿐인데 넷이 됨.
        // 문서 스크롤(html · body)은 자르지 않는다(아래로 내리면 보임) · position: fixed는 조상의 잘라 냄을 벗어나므로 거기서 멈춘다
        // transform이 버튼과 자르는 상자 사이에 있으면 그 상자의 좌표계에서 하나씩 댄다(헤더 주석)
        const clippedOut = (el) => {
            const r = el.getBoundingClientRect();
            let [L, T, R, B] = [r.left, r.top, r.right, r.bottom];
            const chain = tchain(el);
            const own = { l: L, t: T, r: R, b: B };
            for (let cur = el; cur &&
                cur.parentElement &&
                cur.parentElement !== document.body &&
                cur.parentElement !== document.documentElement; cur = cur.parentElement) {
                if (getComputedStyle(cur).position === "fixed")
                    break;
                const cs = getComputedStyle(cur.parentElement);
                const cx = cs.overflowX !== "visible";
                const cy = cs.overflowY !== "visible";
                if (!cx && !cy)
                    continue;
                const a = cur.parentElement.getBoundingClientRect();
                if (chain.length) {
                    const m = toFrame(own, chain, cur.parentElement);
                    if ((cx && Math.min(m.r, a.right) - Math.max(m.l, a.left) < 1) ||
                        (cy && Math.min(m.b, a.bottom) - Math.max(m.t, a.top) < 1))
                        return true;
                    continue;
                }
                if (cx)
                    [L, R] = [Math.max(L, a.left), Math.min(R, a.right)];
                if (cy)
                    [T, B] = [Math.max(T, a.top), Math.min(B, a.bottom)];
                if (R - L < 1 || B - T < 1)
                    return true;
            }
            return false;
        };
        const isPrimary = (el) => shown(el) &&
            !clippedOut(el) &&
            (el.hasAttribute("data-variant")
                ? el.getAttribute("data-variant") === "primary"
                : el.classList.contains("button--primary")) &&
            (el.localName === "button" ||
                el.localName === "a" ||
                el.getAttribute("role") === "button");
        const dialogs = [
            ...document.querySelectorAll("[role=dialog],[role=alertdialog]"),
        ].filter(shown);
        const primary = [];
        const all = [...document.querySelectorAll("button,a,[role=button]")].filter(isPrimary);
        primary.push({
            where: "페이지",
            count: all.filter((el) => !dialogs.some((d) => d.contains(el))).length,
        });
        dialogs.forEach((d, i) => primary.push({
            where: `다이얼로그 ${i + 1}(${d.getAttribute("aria-label") ?? d.querySelector("h1,h2,h3")?.textContent?.trim() ?? ""})`,
            count: all.filter((el) => d.contains(el)).length,
        }));
        for (const p of primary)
            if (p.count > arg.maxPrimary)
                violations.push(`주요 액션 ${p.count}개(${p.where}) — 한 영역에 ${arg.maxPrimary}개까지. 나머지는 variant="secondary" · "outline" · "ghost"로 낮춥니다`);
        let font = null;
        if (arg.font !== false) {
            // document.fonts.ready는 맨 앞에서 기다렸다
            const want = new RegExp(arg.font, "i");
            const loaded = [
                ...new Set([...document.fonts]
                    .filter((f) => f.status === "loaded" &&
                    want.test(f.family) &&
                    !/fallback/i.test(f.family))
                    .map((f) => f.family.replace(/^["']|["']$/g, ""))),
            ];
            const body = getComputedStyle(document.body)
                .fontFamily.split(",")[0]
                .trim()
                .replace(/^["']|["']$/g, "");
            font = { loaded, body };
            if (!loaded.length)
                violations.push(`글꼴 ${arg.font}을 로드하지 않았습니다 — 앱 루트 레이아웃에서 next/font/local로 로드합니다(docs/getting-started.md 5)`);
            else if (!loaded.includes(body))
                violations.push(`body 글꼴의 첫 이름이 ${body} — 로드된 ${loaded.join(" · ")}가 아닙니다(next/font/local의 variable을 --kui-font-body로 · html에 className)`);
        }
        // ⑤ 위치 — 슬롯 이름 → 놓일 곳(조상 슬롯) · 안에 두지 않을 것(자손 슬롯)
        const placement = [];
        for (const [slot, rule] of Object.entries(arg.placement)) {
            const who = rule.names.join(" · ");
            for (const el of document.querySelectorAll(`[data-slot="${slot}"]`)) {
                if (!shown(el))
                    continue;
                if (rule.allowedIn.length &&
                    !rule.allowedIn.some((a) => el.parentElement?.closest(`[data-slot="${a}"]`)))
                    placement.push(`${who} — ${rule.allowedIn.join(" · ")} 안에 둡니다(지금 밖)`);
                for (const n of rule.mustNotContain) {
                    const inner = [...el.querySelectorAll(`[data-slot="${n}"]`)].filter(shown);
                    if (inner.length)
                        placement.push(`${who} — 안에 ${n}을 두지 않습니다(${inner.length})`);
                }
            }
        }
        if (placement.length)
            violations.push(`위치 규칙 ${placement.length} — ${[...new Set(placement)].join(" / ")}. 셸 템플릿은 앱 레이아웃에 하나, 페이지 템플릿은 화면마다 하나(템플릿 선택 — docs/templates.md)`);
        // ⑥ 상위 이동 하나 — 현재 위치와 헤더 상위 링크가 함께 보이면 둘
        const upward = {
            breadcrumb: [
                ...document.querySelectorAll('[data-slot="breadcrumb"]'),
            ].filter(shown).length,
            parent: [
                ...document.querySelectorAll('[data-slot="page-parent"]'),
            ].filter(shown).length,
        };
        // ⑦ 액션 바 아이콘 — 보이는 버튼마다 첫 자식이 아이콘 영역(kui-button-icon)인지
        const mixed = [];
        for (const row of document.querySelectorAll('[data-slot="page-actions"]')) {
            if (!shown(row))
                continue;
            const buttons = [...row.querySelectorAll(".kui-button")].filter((b) => shown(b) && b.getAttribute("data-slot") !== "page-more");
            const lead = buttons.filter((b) => b.firstElementChild?.classList.contains("kui-button-icon"));
            if (lead.length && lead.length < buttons.length)
                mixed.push(`${buttons.length - lead.length}개 없음(${buttons
                    .filter((b) => !lead.includes(b))
                    .map((b) => b.textContent?.trim())
                    .join(" · ")})`);
        }
        if (mixed.length)
            violations.push(`액션 바 아이콘 섞임 ${mixed.length} — ${mixed.join(" / ")}. 한 액션 바의 액션은 모두 icon을 주거나 모두 뺍니다(인쇄 그림은 템플릿이 액션 바를 따름)`);
        // ⑧ 상품 사진 비율 하나 — 보이는 세로 상품 카드의 이미지 영역 비율(카드가 data-ratio로 냄 — 그리드 photoRatio · 카드 ratio · 기본 1:1)
        const photoRatios = {};
        for (const el of document.querySelectorAll('[data-slot="product-card"][data-orientation="vertical"]')) {
            if (!shown(el))
                continue;
            const r = el.getAttribute("data-ratio") ?? "1:1";
            photoRatios[r] = (photoRatios[r] ?? 0) + 1;
        }
        if (Object.keys(photoRatios).length > 1)
            violations.push(`상품 사진 비율 ${Object.keys(photoRatios).length}가지 — ${Object.entries(photoRatios)
                .map(([r, n]) => `${r}(카드 ${n})`)
                .join(" · ")}. 한 화면의 상품 사진 비율은 하나입니다(기초 5) — 그리드마다 CardGrid photoRatio를 같게, 그리드 밖 카드는 ProductCard ratio를 같게 줍니다`);
        if (upward.breadcrumb && upward.parent)
            violations.push(`상위 이동 둘 — 현재 위치(Breadcrumb ${upward.breadcrumb})와 헤더 상위 링크(parentLink ${upward.parent})가 함께 있습니다. 현재 위치가 있는 셸(AdminFrame)에서는 header.parentLink를 전달하지 않습니다(목록 쿼리는 SetCrumb parentHref · 규칙 4.7)`);
        // ⑨ 크기 0인 그림 — 보이는 이미지 영역(체크: display · content-visibility · visibility)의 너비 · 높이
        const seen = (el) => typeof el.checkVisibility === "function"
            ? el.checkVisibility({ visibilityProperty: true })
            : shown(el);
        const zeroPhotos = [];
        /** 이미 걸린 이미지 영역 · 컨테이너 — 그 안쪽은 다시 세지 않는다 */
        const zeroAt = [];
        for (const el of document.querySelectorAll('[data-slot="photo"],[data-photo]')) {
            if (!seen(el))
                continue;
            const r = el.getBoundingClientRect();
            if (r.width >= 1 && r.height >= 1)
                continue;
            zeroAt.push(el);
            const name = el.getAttribute("aria-label") ?? el.querySelector("img")?.alt ?? "";
            zeroPhotos.push(`${el.getAttribute("data-slot") ?? el.localName}${name ? `(${name})` : ""} ${Math.round(r.width * 10) / 10}×${Math.round(r.height * 10) / 10}`);
        }
        if (zeroPhotos.length)
            violations.push(`크기 0인 그림 ${zeroPhotos.length} — ${[...new Set(zeroPhotos)].join(" · ")}. 이미지 영역(Photo)은 너비를 감싸는 영역에서 받고 높이는 비율이 정합니다 — 세로 flex 안의 mx-auto 래퍼 · 너비 없는 래퍼는 내용 너비(0)로 줄어듭니다: 래퍼에 너비를 주거나 Row · Split의 영역에 둡니다`);
        // ⑨ 크기 0인 컨테이너 — 크기 컨테인먼트 컨테이너(container-type inline-size · size)의 내용 상자(테두리 · 안쪽 여백을 뺀 레이아웃 너비 · size면 높이도)
        const zeroBoxes = [];
        for (const el of document.body.querySelectorAll("*")) {
            const cs = getComputedStyle(el);
            const ct = cs.containerType ?? "";
            const inline = /(?:^|\s)inline-size(?:\s|$)/.test(ct);
            const both = /(?:^|\s)size(?:\s|$)/.test(ct);
            if (!inline && !both)
                continue;
            // 인라인 상자에는 크기 컨테인먼트가 걸리지 않는다 · contents는 상자가 없다
            if (/^(?:inline|contents|none)$/.test(cs.display) || !seen(el))
                continue;
            if (!el.children.length && !el.textContent?.trim())
                continue;
            if (zeroAt.some((z) => z.contains(el)))
                continue;
            const r = el.getBoundingClientRect();
            const w = r.width -
                px(cs.borderLeftWidth) -
                px(cs.borderRightWidth) -
                px(cs.paddingLeft) -
                px(cs.paddingRight);
            const h = r.height -
                px(cs.borderTopWidth) -
                px(cs.borderBottomWidth) -
                px(cs.paddingTop) -
                px(cs.paddingBottom);
            const lack = [
                w < 1 && `내용 너비 ${Math.round(w * 10) / 10}`,
                both && h < 1 && `내용 높이 ${Math.round(h * 10) / 10}`,
            ].filter(Boolean);
            if (!lack.length)
                continue;
            zeroAt.push(el);
            const cls = [...el.classList].find((k) => k.startsWith("kui-"));
            zeroBoxes.push(`${el.getAttribute("data-slot") ?? (cls ? `.${cls}` : el.localName)} ${lack.join(" · ")}`);
        }
        if (zeroBoxes.length)
            violations.push(`크기 0인 컨테이너 ${zeroBoxes.length} — ${[...new Set(zeroBoxes)].join(" · ")}. 크기 컨테인먼트 컨테이너(루트가 컨테이너인 컴포넌트 — Panel 등)은 제 내용으로 너비를 정하지 않습니다 — 내용 너비에 맞추는 래퍼(self-start · items-start · w-fit · inline-block) 안에 두지 말고, 래퍼를 늘이거나(w-full · 늘임) Row · Split의 영역에 둡니다`);
        const EDGE = 1;
        const SKIP_TEXT = new Set([
            "script",
            "style",
            "noscript",
            "template",
            "title",
            "textarea",
            "select",
            "option",
        ]);
        /** 화면 읽기 전용 숨김(sr-only · visually-hidden) — clip · clip-path · 잘라 내는 1px 상자(자기 또는 조상) */
        const srMemo = new Map();
        const srOnly = (el) => {
            if (!el || el === document.body || el === document.documentElement)
                return false;
            const memo = srMemo.get(el);
            if (memo !== undefined)
                return memo;
            const cs = getComputedStyle(el);
            const r = el.getBoundingClientRect();
            const hit = (cs.position === "absolute" && cs.clip !== "auto" && cs.clip !== "") ||
                cs.clipPath !== "none" ||
                (cs.overflowX !== "visible" && (r.width <= 1 || r.height <= 1)) ||
                srOnly(el.parentElement);
            srMemo.set(el, hit);
            return hit;
        };
        /** 요소의 안쪽(패딩) 상자 — 넘친 것을 자르는 자리 */
        const paddingBox = (el, cs) => {
            const r = el.getBoundingClientRect();
            return {
                l: r.left + px(cs.borderLeftWidth),
                t: r.top + px(cs.borderTopWidth),
                r: r.right - px(cs.borderRightWidth),
                b: r.bottom - px(cs.borderBottomWidth),
            };
        };
        const boxOnly = /^(?:inline|contents|none|table-row|table-row-group)$/;
        const clipMemo = new Map();
        const clipOf = (from) => {
            if (clipMemo.has(from))
                return clipMemo.get(from);
            const c = {
                l: -Infinity,
                t: -Infinity,
                r: Infinity,
                b: Infinity,
                fl: -Infinity,
                fr: Infinity,
                at: [],
            };
            let folded = false;
            let doneX = false;
            let doneY = false;
            let any = false;
            const apply = (a, cs) => {
                if (boxOnly.test(cs.display))
                    return;
                const ox = cs.overflowX;
                const oy = cs.overflowY;
                if (ox === "visible" && oy === "visible")
                    return;
                const p = paddingBox(a, cs);
                let x = false;
                let y = false;
                if (!doneX) {
                    if (ox === "auto" || ox === "scroll")
                        doneX = true;
                    else if (ox !== "visible" && cs.textOverflow === "ellipsis") {
                        if (!folded)
                            [c.fl, c.fr, folded] = [p.l, p.r, true];
                    }
                    else if (ox !== "visible") {
                        c.l = Math.max(c.l, p.l);
                        c.r = Math.min(c.r, p.r);
                        any = x = true;
                    }
                }
                if (!doneY) {
                    if (oy === "auto" || oy === "scroll")
                        doneY = true;
                    else if (oy !== "visible") {
                        c.t = Math.max(c.t, p.t);
                        c.b = Math.min(c.b, p.b);
                        any = y = true;
                    }
                }
                if (x || y)
                    c.at.push({ el: a, x, y, p });
            };
            apply(from, getComputedStyle(from));
            let x = from;
            let abs = false;
            while (!(doneX && doneY)) {
                const xs = getComputedStyle(x);
                if (xs.position === "fixed")
                    break;
                if (xs.position === "absolute")
                    abs = true;
                const a = x.parentElement;
                if (!a || a === document.body || a === document.documentElement)
                    break;
                const as = getComputedStyle(a);
                x = a;
                if (abs) {
                    // transform(translate · rotate · scale도)은 담는 블록을 연다 — 측정하는 동안 껐으므로 끄기 전 목록으로 본다
                    if (as.position === "static" && !tfs.has(a))
                        continue;
                    abs = false;
                }
                apply(a, as);
            }
            const out = any ? c : null;
            clipMemo.set(from, out);
            return out;
        };
        const clipped = new Map();
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const range = document.createRange();
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            const text = (n.nodeValue ?? "").trim();
            const el = n.parentElement;
            if (!text || !el || clipped.has(el))
                continue;
            if (SKIP_TEXT.has(el.localName) || el.closest("svg"))
                continue;
            if ((typeof el.checkVisibility === "function" &&
                !el.checkVisibility({
                    visibilityProperty: true,
                    opacityProperty: true,
                })) ||
                !shown(el) ||
                srOnly(el))
                continue;
            const c = clipOf(el);
            if (!c)
                continue;
            const chain = tchain(el);
            const lh = px(getComputedStyle(el).lineHeight);
            range.selectNodeContents(n);
            for (const q of range.getClientRects()) {
                if (q.width < EDGE || q.height < EDGE)
                    continue;
                // 줄의 세로 끝은 줄 높이 — 글자 상자(글꼴의 오름 · 내림)가 줄 높이보다 크면 그만큼은 잘려도 글이 아니다
                const half = lh && lh < q.height ? lh / 2 : q.height / 2;
                const mid = (q.top + q.bottom) / 2;
                // 말줄임 요소 안 줄은 그 상자에서 접힌다 — 가로 끝을 그 상자로
                const line = {
                    l: Math.max(q.left, c.fl),
                    r: Math.min(q.right, c.fr),
                    t: mid - half,
                    b: mid + half,
                };
                let sides;
                if (!chain.length) {
                    // 모두 가려진 줄은 보이지 않는 것(슬라이드 컨테이너 밖 슬라이드 · 닫힌 접힘)
                    if (Math.min(line.r, c.r) - Math.max(line.l, c.l) < EDGE ||
                        Math.min(line.b, c.b) - Math.max(line.t, c.t) < EDGE)
                        continue;
                    sides = [
                        line.t < c.t - EDGE && "위",
                        line.b > c.b + EDGE && "아래",
                        line.l < c.l - EDGE && "왼쪽",
                        line.r > c.r + EDGE && "오른쪽",
                    ].filter((v) => !!v);
                }
                else {
                    // transform이 있으면 자르는 상자마다 그 좌표계에서 — 한 상자에 모두 가려지면 보이지 않는 줄
                    const out = new Set();
                    let hidden = false;
                    for (const k of c.at) {
                        const m = toFrame(line, chain, k.el);
                        if ((k.x && Math.min(m.r, k.p.r) - Math.max(m.l, k.p.l) < EDGE) ||
                            (k.y && Math.min(m.b, k.p.b) - Math.max(m.t, k.p.t) < EDGE)) {
                            hidden = true;
                            break;
                        }
                        if (k.y && m.t < k.p.t - EDGE)
                            out.add("위");
                        if (k.y && m.b > k.p.b + EDGE)
                            out.add("아래");
                        if (k.x && m.l < k.p.l - EDGE)
                            out.add("왼쪽");
                        if (k.x && m.r > k.p.r + EDGE)
                            out.add("오른쪽");
                    }
                    if (hidden)
                        continue;
                    sides = ["위", "아래", "왼쪽", "오른쪽"].filter((v) => out.has(v));
                }
                if (!sides.length)
                    continue;
                const cls = [...el.classList].find((k) => k.startsWith("kui-"));
                const slot = el.closest("[data-slot]")?.getAttribute("data-slot");
                clipped.set(el, `“${text.slice(0, 16)}${text.length > 16 ? "…" : ""}” ${el.localName}${cls ? `.${cls}` : ""}${slot ? `(${slot})` : ""} — ${sides.join(" · ")}`);
                break;
            }
        }
        const clippedText = [...clipped.values()];
        if (clippedText.length)
            violations.push(`잘린 글 ${clippedText.length} — ${clippedText.slice(0, 6).join(" / ")}${clippedText.length > 6 ? ` 외 ${clippedText.length - 6}` : ""}. 글 줄이 잘라 내는 상자(overflow hidden) 밖으로 나가 보이다 맙니다 — 줄 수를 컨테이너에 맞추거나(줄 제한은 그 글 요소에 — 말줄임) 상자가 글을 담게 크기를 풉니다`);
        return {
            violations,
            surfaces: surfaces.length,
            nested,
            primary,
            radii,
            font,
            placement,
            upward,
            photoRatios,
            zeroPhotos,
            zeroBoxes,
            clippedText,
        };
    }
    finally {
        restore();
    }
}
/** 그린 페이지를 검사한다 — violations가 비면 통과 */
export async function checkRender(page, options = {}) {
    const notSurface = {};
    for (const [name, not] of Object.entries(NOT_SURFACE))
        if (not !== true && KUI_SURFACES[name])
            notSurface[KUI_SURFACES[name]] = { ...not };
    const arg = {
        surfaces: { ...KUI_SURFACES },
        overlays: Object.values(KUI_OVERLAYS),
        notSurface,
        controls: CONTROL_TAGS,
        allow: [...NESTING_ALLOWED, ...(options.allowNested ?? [])],
        maxPrimary: options.maxPrimary ?? 2,
        font: options.font ?? "pretendard",
        placement: KUI_PLACEMENT,
    };
    return page.evaluate(inPage, arg);
}
