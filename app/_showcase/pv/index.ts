// 만들어진 파일 — node scripts/showcase-pv.mjs index(손으로 고치지 않음)
export type PvFrame = "card" | "scene" | "example" | "hero"
export const PREVIEWS: Record<
  string,
  { frame: PvFrame; load: () => Promise<{ default: () => React.ReactNode }> }
> = {
  "card/address-fields": {
    frame: "scene",
    load: () => import("./card/address-fields"),
  },
  "card/alert": {
    frame: "card",
    load: () => import("./card/alert"),
  },
  "card/amount-input": {
    frame: "card",
    load: () => import("./card/amount-input"),
  },
  "card/anchor-nav": {
    frame: "card",
    load: () => import("./card/anchor-nav"),
  },
  "card/aria-router": {
    frame: "card",
    load: () => import("./card/aria-router"),
  },
  "card/aspect-ratio": {
    frame: "card",
    load: () => import("./card/aspect-ratio"),
  },
  "card/attempt-key": {
    frame: "card",
    load: () => import("./card/attempt-key"),
  },
  "card/avatar": {
    frame: "card",
    load: () => import("./card/avatar"),
  },
  "card/back-button": {
    frame: "card",
    load: () => import("./card/back-button"),
  },
  "card/back-forward-refresh": {
    frame: "card",
    load: () => import("./card/back-forward-refresh"),
  },
  "card/back-to-top": {
    frame: "card",
    load: () => import("./card/back-to-top"),
  },
  "card/bank-field": {
    frame: "card",
    load: () => import("./card/bank-field"),
  },
  "card/banner": {
    frame: "card",
    load: () => import("./card/banner"),
  },
  "card/bottom-sheet": {
    frame: "card",
    load: () => import("./card/bottom-sheet"),
  },
  "card/breadcrumb": {
    frame: "card",
    load: () => import("./card/breadcrumb"),
  },
  "card/busy-mark": {
    frame: "card",
    load: () => import("./card/busy-mark"),
  },
  "card/button": {
    frame: "card",
    load: () => import("./card/button"),
  },
  "card/button-group": {
    frame: "card",
    load: () => import("./card/button-group"),
  },
  "card/button-link": {
    frame: "card",
    load: () => import("./card/button-link"),
  },
  "card/character-count": {
    frame: "card",
    load: () => import("./card/character-count"),
  },
  "card/chart-area-donut": {
    frame: "scene",
    load: () => import("./card/chart-area-donut"),
  },
  "card/chart-bars": {
    frame: "scene",
    load: () => import("./card/chart-bars"),
  },
  "card/checkbox": {
    frame: "card",
    load: () => import("./card/checkbox"),
  },
  "card/choice-card": {
    frame: "card",
    load: () => import("./card/choice-card"),
  },
  "card/code-block": {
    frame: "card",
    load: () => import("./card/code-block"),
  },
  "card/code-kbd": {
    frame: "card",
    load: () => import("./card/code-kbd"),
  },
  "card/combo-box": {
    frame: "card",
    load: () => import("./card/combo-box"),
  },
  "card/command-result": {
    frame: "card",
    load: () => import("./card/command-result"),
  },
  "card/confirm-dialog": {
    frame: "card",
    load: () => import("./card/confirm-dialog"),
  },
  "card/container": {
    frame: "scene",
    load: () => import("./card/container"),
  },
  "card/copy-button": {
    frame: "card",
    load: () => import("./card/copy-button"),
  },
  "card/count-badge": {
    frame: "card",
    load: () => import("./card/count-badge"),
  },
  "card/data-table": {
    frame: "scene",
    load: () => import("./card/data-table"),
  },
  "card/date-field": {
    frame: "card",
    load: () => import("./card/date-field"),
  },
  "card/date-range": {
    frame: "card",
    load: () => import("./card/date-range"),
  },
  "card/detail-list": {
    frame: "card",
    load: () => import("./card/detail-list"),
  },
  "card/disclosure": {
    frame: "card",
    load: () => import("./card/disclosure"),
  },
  "card/divider": {
    frame: "card",
    load: () => import("./card/divider"),
  },
  "card/drawer": {
    frame: "scene",
    load: () => import("./card/drawer"),
  },
  "card/editable-section": {
    frame: "card",
    load: () => import("./card/editable-section"),
  },
  "card/editable-table": {
    frame: "scene",
    load: () => import("./card/editable-table"),
  },
  "card/empty-state": {
    frame: "card",
    load: () => import("./card/empty-state"),
  },
  "card/error-state": {
    frame: "card",
    load: () => import("./card/error-state"),
  },
  "card/error-summary": {
    frame: "card",
    load: () => import("./card/error-summary"),
  },
  "card/field": {
    frame: "card",
    load: () => import("./card/field"),
  },
  "card/file-button": {
    frame: "card",
    load: () => import("./card/file-button"),
  },
  "card/file-field": {
    frame: "card",
    load: () => import("./card/file-field"),
  },
  "card/file-value": {
    frame: "card",
    load: () => import("./card/file-value"),
  },
  "card/filter": {
    frame: "card",
    load: () => import("./card/filter"),
  },
  "card/filter-chips": {
    frame: "card",
    load: () => import("./card/filter-chips"),
  },
  "card/focus-ring": {
    frame: "card",
    load: () => import("./card/focus-ring"),
  },
  "card/footer": {
    frame: "scene",
    load: () => import("./card/footer"),
  },
  "card/form-dialog": {
    frame: "card",
    load: () => import("./card/form-dialog"),
  },
  "card/form-frame": {
    frame: "card",
    load: () => import("./card/form-frame"),
  },
  "card/gallery": {
    frame: "scene",
    load: () => import("./card/gallery"),
  },
  "card/grid": {
    frame: "scene",
    load: () => import("./card/grid"),
  },
  "card/icon-button": {
    frame: "card",
    load: () => import("./card/icon-button"),
  },
  "card/input-group": {
    frame: "card",
    load: () => import("./card/input-group"),
  },
  "card/leave-guard": {
    frame: "card",
    load: () => import("./card/leave-guard"),
  },
  "card/line-card": {
    frame: "card",
    load: () => import("./card/line-card"),
  },
  "card/link-card": {
    frame: "card",
    load: () => import("./card/link-card"),
  },
  "card/list": {
    frame: "card",
    load: () => import("./card/list"),
  },
  "card/list-panel": {
    frame: "scene",
    load: () => import("./card/list-panel"),
  },
  "card/list-query": {
    frame: "card",
    load: () => import("./card/list-query"),
  },
  "card/lists": {
    frame: "card",
    load: () => import("./card/lists"),
  },
  "card/mark": {
    frame: "card",
    load: () => import("./card/mark"),
  },
  "card/menu": {
    frame: "card",
    load: () => import("./card/menu"),
  },
  "card/meter": {
    frame: "card",
    load: () => import("./card/meter"),
  },
  "card/multi-select": {
    frame: "card",
    load: () => import("./card/multi-select"),
  },
  "card/num": {
    frame: "card",
    load: () => import("./card/num"),
  },
  "card/otp-field": {
    frame: "card",
    load: () => import("./card/otp-field"),
  },
  "card/page-head": {
    frame: "card",
    load: () => import("./card/page-head"),
  },
  "card/page-vars": {
    frame: "card",
    load: () => import("./card/page-vars"),
  },
  "card/pagination": {
    frame: "scene",
    load: () => import("./card/pagination"),
  },
  "card/panel": {
    frame: "card",
    load: () => import("./card/panel"),
  },
  "card/password-field": {
    frame: "card",
    load: () => import("./card/password-field"),
  },
  "card/photo": {
    frame: "card",
    load: () => import("./card/photo"),
  },
  "card/photo-manager": {
    frame: "scene",
    load: () => import("./card/photo-manager"),
  },
  "card/prev-next": {
    frame: "card",
    load: () => import("./card/prev-next"),
  },
  "card/price": {
    frame: "card",
    load: () => import("./card/price"),
  },
  "card/print-button": {
    frame: "card",
    load: () => import("./card/print-button"),
  },
  "card/product-card": {
    frame: "card",
    load: () => import("./card/product-card"),
  },
  "card/progress": {
    frame: "card",
    load: () => import("./card/progress"),
  },
  "card/prose": {
    frame: "card",
    load: () => import("./card/prose"),
  },
  "card/quantity-field": {
    frame: "card",
    load: () => import("./card/quantity-field"),
  },
  "card/quote": {
    frame: "card",
    load: () => import("./card/quote"),
  },
  "card/radar-chart": {
    frame: "scene",
    load: () => import("./card/radar-chart"),
  },
  "card/radio-group": {
    frame: "card",
    load: () => import("./card/radio-group"),
  },
  "card/rail": {
    frame: "card",
    load: () => import("./card/rail"),
  },
  "card/reduced-motion": {
    frame: "card",
    load: () => import("./card/reduced-motion"),
  },
  "card/refocus": {
    frame: "card",
    load: () => import("./card/refocus"),
  },
  "card/sales": {
    frame: "card",
    load: () => import("./card/sales"),
  },
  "card/save-form": {
    frame: "card",
    load: () => import("./card/save-form"),
  },
  "card/save-toggle": {
    frame: "card",
    load: () => import("./card/save-toggle"),
  },
  "card/scroll-shadow": {
    frame: "card",
    load: () => import("./card/scroll-shadow"),
  },
  "card/search-field": {
    frame: "card",
    load: () => import("./card/search-field"),
  },
  "card/segmented-control": {
    frame: "card",
    load: () => import("./card/segmented-control"),
  },
  "card/select": {
    frame: "card",
    load: () => import("./card/select"),
  },
  "card/side-nav": {
    frame: "scene",
    load: () => import("./card/side-nav"),
  },
  "card/skeleton": {
    frame: "card",
    load: () => import("./card/skeleton"),
  },
  "card/slider": {
    frame: "card",
    load: () => import("./card/slider"),
  },
  "card/split-pane": {
    frame: "scene",
    load: () => import("./card/split-pane"),
  },
  "card/stat-tiles": {
    frame: "card",
    load: () => import("./card/stat-tiles"),
  },
  "card/stats-toolbar": {
    frame: "card",
    load: () => import("./card/stats-toolbar"),
  },
  "card/status-badge": {
    frame: "card",
    load: () => import("./card/status-badge"),
  },
  "card/status-tabs": {
    frame: "card",
    load: () => import("./card/status-tabs"),
  },
  "card/stepper": {
    frame: "card",
    load: () => import("./card/stepper"),
  },
  "card/sticky-bar": {
    frame: "scene",
    load: () => import("./card/sticky-bar"),
  },
  "card/summary-panel": {
    frame: "card",
    load: () => import("./card/summary-panel"),
  },
  "card/switch": {
    frame: "card",
    load: () => import("./card/switch"),
  },
  "card/tabs": {
    frame: "card",
    load: () => import("./card/tabs"),
  },
  "card/text-area": {
    frame: "card",
    load: () => import("./card/text-area"),
  },
  "card/text-link": {
    frame: "card",
    load: () => import("./card/text-link"),
  },
  "card/theme-mode": {
    frame: "card",
    load: () => import("./card/theme-mode"),
  },
  "card/theme-toggle": {
    frame: "card",
    load: () => import("./card/theme-toggle"),
  },
  "card/time-field": {
    frame: "card",
    load: () => import("./card/time-field"),
  },
  "card/timeline": {
    frame: "card",
    load: () => import("./card/timeline"),
  },
  "card/toast": {
    frame: "card",
    load: () => import("./card/toast"),
  },
  "card/toggle-button": {
    frame: "card",
    load: () => import("./card/toggle-button"),
  },
  "card/tooltip": {
    frame: "card",
    load: () => import("./card/tooltip"),
  },
  "card/top-nav": {
    frame: "scene",
    load: () => import("./card/top-nav"),
  },
  "card/totals-list": {
    frame: "card",
    load: () => import("./card/totals-list"),
  },
  "card/truncate": {
    frame: "card",
    load: () => import("./card/truncate"),
  },
  "card/undo-list": {
    frame: "card",
    load: () => import("./card/undo-list"),
  },
  "card/value-compare": {
    frame: "scene",
    load: () => import("./card/value-compare"),
  },
  "ex/button/danger": {
    frame: "example",
    load: () => import("./ex/button/danger"),
  },
  "ex/button/form-actions": {
    frame: "example",
    load: () => import("./ex/button/form-actions"),
  },
  "ex/button/full-width": {
    frame: "example",
    load: () => import("./ex/button/full-width"),
  },
  "ex/button/labels": {
    frame: "example",
    load: () => import("./ex/button/labels"),
  },
  "ex/button/overview": {
    frame: "example",
    load: () => import("./ex/button/overview"),
  },
  "ex/button/pending": {
    frame: "example",
    load: () => import("./ex/button/pending"),
  },
  "ex/button/toolbar": {
    frame: "example",
    load: () => import("./ex/button/toolbar"),
  },
  "ex/button/variants": {
    frame: "example",
    load: () => import("./ex/button/variants"),
  },
  hero: {
    frame: "hero",
    load: () => import("./hero"),
  },
}
