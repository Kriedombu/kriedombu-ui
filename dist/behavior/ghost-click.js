// 고스트 클릭 막기 — 같은 연속 클릭(더블클릭)의 두 번째 클릭이 첫 클릭과 다른 컨트롤에 떨어지면 그 클릭을 통째로 삼킨다.
// 패턴: 첫 클릭이 제 위치의 것을 바꾼다(다이얼로그가 닫힘 · 버튼이 사라짐 · 다이얼로그가 열려 덮음 · 위치가 밀림) → 사람의 더블클릭 간격 안에
//   두 번째 클릭이 그 위치에 새로 온 것(닫힌 다이얼로그 아래 줄의 버튼 · 맨 위로 버튼 아래 본문)을 누른다.
//   서버가 사람의 더블클릭 간격보다 빨리 답하면 처리 중 잠금(UC-39-08)으로는 막지 못한다 — 잠긴 버튼이 이미 없다.
// 근거: Google 「Creating Fast Buttons for Mobile Web Applications」의 click buster — 문서 캡처 단계에서 누른 위치 근처 ·
//   짧은 시간 안의 클릭을 다른 처리보다 먼저 막는다(Dart ClickBuster.dart · PageSpeed ghost_click_buster.js).
// 「같은 연속 클릭인가」는 운영 체제가 정한다 — 마우스는 클릭 수(UI Events detail · 사용자의 더블클릭 속도 설정을 따름).
//   클릭 수는 mousedown · click에만 포함되고 pointerdown은 0이다(Pointer Events — WebKit만 pointerdown에도 포함함).
//   그래서 후보(시간 500ms · 거리 4px 안 · 다른 컨트롤)인 마우스 pointerdown은 잠깐 붙잡고(전파만 멈춤 — 막으면 mousedown이 오지 않는다)
//   바로 뒤 mousedown의 클릭 수로 가른다: 2 이상이면 삼키고, 1이면(운영 체제가 따로 누른 한 번이라 봄) 붙잡은 pointerdown을 같은 값으로 다시 보낸다.
//   react-aria usePress는 pointerdown에서 press를 시작하고 click에서 onPress를 호출한다 — pointerdown을 놓치면 click이 와도 누르지 않고,
//   pointerdown을 받고 click을 놓치면 80ms 뒤 스스로 click()한다. 그래서 판정은 클릭이 앱에 닿기 전에 끝난다.
//   터치 · 펜은 클릭 수가 늦게(손을 뗀 뒤) 오므로 시간 500ms(Windows GetDoubleClickTime 기본) · 거리 25px(click buster)로 가른다.
// 같은 컨트롤을 두 번 누르는 더블클릭(글 고르기 · 처리 중 버튼 다시 누름)은 그대로 지나간다. 키보드는 보지 않는다.
// 시간은 performance.now — 테스트가 쥔 시계(page.clock)로 두 클릭 사이를 정할 수 있다
const MULTI_MS = 500;
const SLOP = { mouse: 4, pen: 4, touch: 25 };
/** 누를 수 있는 것 — 클릭이 떨어진 요소에서 가장 가까운 컨트롤 */
const CONTROL = [
    "button",
    "a[href]",
    "input",
    "select",
    "textarea",
    "summary",
    "label",
    '[role="button"]',
    '[role="link"]',
    '[role="menuitem"]',
    '[role="menuitemradio"]',
    '[role="menuitemcheckbox"]',
    '[role="option"]',
    '[role="tab"]',
    '[role="checkbox"]',
    '[role="radio"]',
    '[role="switch"]',
    '[role="slider"]',
    '[role="gridcell"]',
    '[role="row"]',
    "[tabindex]",
].join(",");
const controlOf = (t) => t instanceof Element ? t.closest(CONTROL) : null;
/** 삼킬 것 — 두 번째 클릭이 내는 사건 모두(react-aria usePress는 pointer, 포커스 · 글 고르기는 mouse, 링크 · 앱 처리는 click) */
const SWALLOW = [
    "pointerdown",
    "mousedown",
    "pointerup",
    "mouseup",
    "click",
    "dblclick",
];
/** 다시 보낼 pointerdown에 옮길 값 — react-aria는 width · height 0을 스크린 리더 클릭으로 본다 */
const POINTER_INIT = [
    "pointerId",
    "width",
    "height",
    "pressure",
    "tangentialPressure",
    "tiltX",
    "tiltY",
    "twist",
    "pointerType",
    "isPrimary",
    "screenX",
    "screenY",
    "clientX",
    "clientY",
    "button",
    "buttons",
    "ctrlKey",
    "shiftKey",
    "altKey",
    "metaKey",
];
let installs = 0;
let stop = null;
function install() {
    let last = null;
    /** 삼키는 중인가 — 그 클릭의 dblclick까지 · 길어야 500ms */
    let eating = false;
    let eatUntil = 0;
    /** 붙잡은 마우스 pointerdown — 바로 뒤 mousedown의 클릭 수로 가른다 */
    let held = null;
    /** 다시 보내는 중 — 제 듣개가 다시 가르지 않게 */
    let replaying = false;
    /** 다시 보낸 pointerdown을 앱이 막았을 때 — 이 클릭의 mouseup도 내지 않는다 */
    let suppressUp = false;
    const swallow = (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
    };
    const begin = (e, control) => {
        eating = false;
        last = control
            ? { x: e.clientX, y: e.clientY, at: performance.now(), control }
            : null;
    };
    const eat = (e, prev) => {
        // 연속 클릭이 이어지는 동안(세 번째 클릭도) 같은 첫 컨트롤을 기준으로 둔다
        const now = performance.now();
        last = { ...prev, x: e.clientX, y: e.clientY, at: now };
        eating = true;
        eatUntil = now + MULTI_MS;
    };
    const replay = (e) => {
        const init = {
            bubbles: true,
            cancelable: true,
            composed: true,
            view: window,
            detail: e.detail,
        };
        for (const k of POINTER_INIT)
            init[k] = e[k];
        const again = new PointerEvent("pointerdown", init);
        replaying = true;
        try {
            ;
            e.target.dispatchEvent(again);
        }
        finally {
            replaying = false;
        }
        return again.defaultPrevented;
    };
    const onDown = (e) => {
        if (replaying || !e.isPrimary || e.button !== 0)
            return;
        held = null;
        const now = performance.now();
        const control = controlOf(e.target);
        const prev = last;
        const slop = SLOP[e.pointerType] ?? SLOP.mouse;
        if (!prev ||
            now - prev.at > MULTI_MS ||
            Math.hypot(e.clientX - prev.x, e.clientY - prev.y) > slop ||
            control === prev.control) {
            begin(e, control);
            return;
        }
        if (e.pointerType === "mouse") {
            if (e.detail === 1) {
                begin(e, control);
                return;
            }
            if (e.detail === 0) {
                // 클릭 수는 바로 뒤 mousedown에 — 전파만 멈추고 붙잡는다(preventDefault는 mousedown을 없앤다)
                e.stopImmediatePropagation();
                held = { e, prev, control };
                return;
            }
        }
        eat(e, prev);
        swallow(e);
    };
    const onMouseDown = (e) => {
        if (replaying)
            return;
        const h = held;
        held = null;
        if (h) {
            if (e.detail >= 2) {
                eat(h.e, h.prev);
                swallow(e);
                return;
            }
            // 운영 체제가 따로 누른 한 번이라 본다 — 붙잡은 클릭을 앱에 보낸다
            begin(h.e, h.control);
            // 앱이 pointerdown을 막으면 브라우저는 mousedown · mouseup을 내지 않는다 — 그대로 따른다
            if (replay(h.e)) {
                e.preventDefault();
                e.stopImmediatePropagation();
                suppressUp = true;
            }
            return;
        }
        onOther(e);
    };
    // 삼키는 동안(이 클릭의 dblclick까지 · 길어야 500ms) 오는 사건은 모두 이 클릭의 것이다 — 다음 클릭은 onDown이 새로 가른다.
    // pointerId로 가르지 않는다: click · dblclick이 PointerEvent인지 · 그 pointerId가 무엇인지는 엔진마다 다르다
    const onOther = (e) => {
        if (replaying)
            return;
        if (held) {
            // mousedown 없이 다음 사건이 왔다(앞선 듣개가 pointerdown을 막음) — 시간 · 거리로 가른 대로 삼킨다
            const h = held;
            held = null;
            eat(h.e, h.prev);
        }
        if (suppressUp && e.type === "mouseup") {
            suppressUp = false;
            e.stopImmediatePropagation();
            return;
        }
        if (!eating)
            return;
        if (performance.now() > eatUntil) {
            eating = false;
            return;
        }
        swallow(e);
        if (e.type === "dblclick")
            eating = false;
    };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("mousedown", onMouseDown, true);
    for (const type of SWALLOW)
        if (type !== "pointerdown" && type !== "mousedown")
            window.addEventListener(type, onOther, true);
    return () => {
        window.removeEventListener("pointerdown", onDown, true);
        window.removeEventListener("mousedown", onMouseDown, true);
        for (const type of SWALLOW)
            if (type !== "pointerdown" && type !== "mousedown")
                window.removeEventListener(type, onOther, true);
    };
}
/**
 * 고스트 클릭 막기를 켠다 — 문서에 하나(여럿이 호출해도 하나 · 마지막이 끄면 꺼짐). 돌려준 함수로 끈다.
 * AriaRouter(NextRouter)가 레이아웃 효과에서 호출한다 — 다른 전역 클릭 듣개(이탈 확인 · 포커스 되돌리기)보다 먼저 듣게
 */
export function guardGhostClicks() {
    if (typeof window === "undefined")
        return () => { };
    if (!installs++)
        stop = install();
    let on = true;
    return () => {
        if (!on)
            return;
        on = false;
        if (!--installs) {
            stop?.();
            stop = null;
        }
    };
}
