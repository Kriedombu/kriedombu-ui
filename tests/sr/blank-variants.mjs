// 빈줄 원인 가르기 탐침의 variant(tests/sr/blank-cause.spec.mjs) — 페이지에서 의심 요소를 끄는 일. 스크린 리더 없이도 호출할 수 있게 따로 둔다
// (맥에서 variant마다 무엇을 끄는지 미리 세어 본다 — 탐침을 스팀덱에 넘기기 전)

/** 끄는 일이 건드리지 않는 것 — 라이브 리전(빈 채로 기다림) */
export const LIVE = '[aria-live],[role="status"],[role="alert"],[role="log"]'

/** [variant, 페이지에 하는 일(브라우저 안 — 인자는 LIVE)] */
export const ALL = [
  ["그대로", null],
  [
    "모든의사요소끔",
    () => {
      const s = document.createElement("style")
      s.textContent = "*::before,*::after{content:none!important}"
      document.head.append(s)
    },
  ],
  [
    "빈블록끔",
    (live) => {
      const keep =
        "img,svg,canvas,video,iframe,input,textarea,select,button,[aria-label],[aria-labelledby],[role=img]"
      for (const el of document.querySelectorAll("body *")) {
        if (el.closest(live) || el.closest("script,style,template")) continue
        if (el.textContent.trim() || el.matches(keep) || el.querySelector(keep))
          continue
        const d = getComputedStyle(el).display
        if (d === "none" || d.startsWith("inline") || d === "contents") continue
        el.style.setProperty("display", "none", "important")
      }
    },
  ],
  [
    "영역끔",
    () => {
      for (const el of document.querySelectorAll(
        'main,nav,aside,header,footer,section,form,fieldset,search,[role="region"],[role="group"],[role="navigation"],[role="complementary"],[role="banner"],[role="contentinfo"],[role="main"],[role="form"],[role="search"],[role="radiogroup"],[role="toolbar"],[role="tabpanel"],[role="tablist"]'
      ))
        el.setAttribute("role", "none")
    },
  ],
  [
    "포커스칸끔",
    () => {
      // 컨트롤이 아닌데 tabindex가 붙은 컨테이너(탭 패널 · 스크롤 영역 · 표 싸개 — 키보드 스크롤용 tabindex 0) — NVDA 브라우즈 모드는 따로 다룬다
      const widget =
        "a[href],button,input,select,textarea,summary,[contenteditable],[role=button],[role=link],[role=checkbox],[role=radio],[role=switch],[role=tab],[role=menuitem],[role=menuitemradio],[role=menuitemcheckbox],[role=option],[role=slider],[role=spinbutton],[role=combobox],[role=textbox],[role=searchbox],[role=gridcell],[role=row],[role=treeitem],[role=separator]"
      for (const el of document.querySelectorAll("[tabindex]"))
        if (!el.matches(widget)) el.removeAttribute("tabindex")
    },
  ],
  [
    "입력칸끔",
    () => {
      for (const el of document.querySelectorAll(
        'input:not([type="hidden"]),textarea,select'
      ))
        el.style.setProperty("display", "none", "important")
    },
  ],
  [
    "공백접기",
    () => {
      const s = document.createElement("style")
      s.textContent = "*{white-space:normal!important}"
      document.head.append(s)
    },
  ],
  // 1차 variant
  [
    "의사요소끔",
    () => {
      const s = document.createElement("style")
      s.textContent =
        ".kui-sr-only::before,.kui-sr-only::after{content:none!important}"
      document.head.append(s)
    },
  ],
  [
    "숨김요소끔",
    () => {
      for (const el of document.querySelectorAll('[aria-hidden="true"]'))
        el.style.setProperty("display", "none", "important")
    },
  ],
  [
    "빈감춤끔",
    () => {
      for (const el of document.querySelectorAll(".kui-sr-only"))
        if (
          !el.textContent.trim() &&
          !el.hasAttribute("aria-live") &&
          !/^(status|alert|log)$/.test(el.getAttribute("role") ?? "")
        )
          el.style.setProperty("display", "none", "important")
    },
  ],
]
