import { type ReactNode } from "react";
import { type Copy } from "./ko.ts";
export type CopyOverrides = {
    [K in keyof Copy]?: Copy[K] extends (...a: never[]) => unknown ? Copy[K] : Copy[K] extends object ? Partial<Copy[K]> : Copy[K];
};
export declare function mergeCopy(over: CopyOverrides, base?: Copy): Copy;
/** 글을 통째로 바꾼다 — 함수 값이 있어 앱의 클라이언트 파일에서 쓴다 */
export declare function CopyProvider({ copy, children, }: {
    /** 바꿀 화면 기본 문구 — 묶음마다 준 키만 바뀌고 나머지는 바깥 값(기본 ko) 그대로. 함수 값은 통째로 바뀐다 */
    copy: CopyOverrides;
    children: ReactNode;
}): import("react").JSX.Element;
export declare const useCopy: () => {
    emptyValue: string;
    action: {
        cancel: string;
        save: string;
    };
    button: {
        pending: string;
    };
    link: {
        newTab: string;
    };
    save: {
        label: string;
        selected: string;
    };
    copy: {
        label: string;
        done: string;
        failed: string;
    };
    print: {
        label: string;
    };
    back: {
        label: string;
    };
    retry: {
        label: string;
        wait: (s: number) => string;
        waitName: (name: string, s: number) => string;
    };
    backToTop: {
        label: string;
    };
    theme: {
        toDark: string;
        toLight: string;
        system: string;
        light: string;
        dark: string;
        label: string;
        current: (v: string) => string;
    };
    select: {
        placeholder: string;
        empty: string;
        required: string;
        readOnly: string;
        invalid: string;
    };
    sort: {
        label: string;
        change: string;
    };
    combo: {
        empty: string;
        open: (label: string) => string;
        clear: (label: string) => string;
    };
    multi: {
        separator: string;
    };
    filter: {
        pick: (label: string) => string;
        clearOne: (label: string) => string;
        on: string;
        off: string;
    };
    filterDrawer: {
        label: string;
        result: string;
        reset: string;
        undo: string;
        applied: (count: number) => string;
        named: (label: string, count: number) => string;
        close: (label: string) => string;
    };
    filterChips: {
        applied: string;
        removeOne: (label: string) => string;
        clear: string;
        undo: string;
        result: string;
        all: string;
        unit: string;
    };
    iconButton: {
        pendingName: (label: string, pending: string) => string;
    };
    saveToggle: {
        itemName: (item: string, label: string) => string;
    };
    copyButton: {
        resultName: (name: string, result: string) => string;
    };
    field: {
        optional: string;
        phoneHint: string;
    };
    amount: {
        notInteger: string;
        notDecimal: (v: number) => string;
        tooLong: (v: number) => string;
        noNegative: string;
    };
    quantity: {
        label: (name: string) => string;
        decrease: (name: string) => string;
        decreaseAtMin: (name: string, min: number) => string;
        increase: (name: string) => string;
        decreaseLabel: (label: string) => string;
        decreaseLabelAtMin: (label: string, min: number) => string;
        increaseLabel: (label: string) => string;
        placeholder: string;
        notNumber: string;
        snappedToStep: (step: number, v: number) => string;
        snappedToMin: (min: number, v: number) => string;
        snappedToMax: (max: number, v: number) => string;
        hint: (min: number, step: number) => string;
    };
    date: {
        openCalendar: string;
        range: (min?: string, max?: string) => string;
        outOfRange: (min?: string, max?: string) => string;
        incomplete: string;
        today: string;
        weekdays: string;
        month: (y: number, m: number) => string;
        monthDay: (m: number, d: number) => string;
        long: (y: number, m: number, d: number) => string;
        withWeekday: (day: string, weekday: string) => string;
    };
    time: {
        period: string;
        am: string;
        pm: string;
        hourUnit: string;
        incomplete: string;
        outOfRange: (min?: string, max?: string) => string;
    };
    dateRange: {
        from: string;
        to: string;
        reversed: string;
        presets: string;
        apply: string;
        incomplete: string;
    };
    count: {
        value: (v: number, max: number) => string;
        over: (v: number, max: number) => string;
        ok: (max: number) => string;
    };
    address: {
        zip: string;
        address: string;
        detail: string;
        detailHelp: string;
        search: string;
        locked: string;
        filled: string;
        digits: string;
        failed: string;
        zipRequired: string;
        addressRequired: string;
    };
    file: {
        choose: string;
        change: string;
        empty: string;
        current: (name: string) => string;
        chosen: (name: string) => string;
        remove: (label: string) => string;
        removeOne: (name: string) => string;
        retryOne: (name: string) => string;
        wrongType: (kinds: string, name: string) => string;
        tooBig: (max: string, name: string, size: string) => string;
        blank: (name: string) => string;
        folder: (name: string) => string;
        onlyOne: string;
        required: string;
        again: string;
        drop: string;
        reading: (name: string) => string;
        uploading: (v: number) => string;
        uploadingAny: string;
        progress: (name: string) => string;
        done: (name: string) => string;
        failed: (name: string, why: string) => string;
        list: string;
        cancel: string;
        cancelOne: (name: string) => string;
        preview: string;
        previewOne: (name: string) => string;
        replace: string;
        replaceOne: (name: string) => string;
        none: string;
        locked: string;
    };
    search: {
        submit: string;
        clear: string;
        fieldLabel: string;
    };
    password: {
        reveal: string;
        revealOf: (label: string) => string;
    };
    bank: {
        label: string;
        placeholder: string;
        other: string;
        otherLabel: string;
        otherHelp: string;
        required: string;
        otherRequired: string;
    };
    table: {
        more: string;
        empty: string;
        loadingLabel: (label: string) => string;
        loadingStatus: (label: string) => string;
        loaded: (label: string, count: number) => string;
        selectAll: string;
        selectColumn: string;
        selectRow: (name: string) => string;
        sortBy: (label: string, ascending: boolean) => string;
    };
    pagination: {
        label: string;
        prev: string;
        next: string;
        pageSuffix: string;
        page: (v: number) => string;
        summary: (a: number, b: number, total: number, unit: string) => string;
        missing: (total: number, unit: string) => string;
        of: (count: number) => string;
        unit: string;
        size: string;
        sizeOption: (v: number) => string;
        firstPage: string;
    };
    list: {
        pending: string;
        unread: string;
        emptyNone: string;
        emptyMissing: string;
        firstPage: string;
    };
    lineCard: {
        remove: string;
        removeLabel: (name: string) => string;
        removed: (name: string) => string;
        undo: string;
        retry: string;
        amount: string;
        removeFailed: string;
        undoFailed: string;
        restored: string;
    };
    undo: {
        remove: string;
        removeLabel: (label: string) => string;
        undo: string;
        undoLabel: (label: string) => string;
        removed: (label: string) => string;
        restored: string;
    };
    timeline: {
        empty: string;
        activity: string;
    };
    editTable: {
        cellLabel: (row: string, col: string) => string;
        saved: string;
        saving: string;
        failed: string;
        retry: string;
    };
    compare: {
        item: string;
        result: string;
        different: string;
        same: string;
        onlyOne: string;
    };
    disclosure: {
        expand: string;
        collapse: string;
        expandLabel: (name: string) => string;
        collapseLabel: (name: string) => string;
    };
    stat: {
        unit: string;
        share: (n: number) => string;
    };
    edit: {
        label: string;
        editLabel: (title: string) => string;
        cancel: string;
        save: string;
        saving: string;
        hiddenValue: string;
        failed: string;
        failedText: string;
    };
    activity: {
        title: string;
        empty: string;
    };
    splitPane: {
        label: string;
        tools: (name: string) => string;
        value: (pane: string, v: number) => string;
        startPane: string;
        start: string;
        even: string;
        end: string;
    };
    photo: {
        failed: (alt: string) => string;
        pending: string;
    };
    gallery: {
        label: (name: string) => string;
        carousel: string;
        slide: string;
        prev: string;
        next: string;
        position: string;
        show: (i: number) => string;
        picker: string;
        alt: (name: string, i: number, total: number) => string;
    };
    rail: {
        fallback: string;
        list: (name: string) => string;
        prev: (name: string) => string;
        next: (name: string) => string;
        pages: (name: string) => string;
        page: (i: number) => string;
    };
    photoManager: {
        title: string;
        description: string;
        upload: string;
        uploading: string;
        count: (v: number, limit: number) => string;
        full: (limit: number) => string;
        up: string;
        down: string;
        first: string;
        replace: string;
        remove: string;
        cover: string;
        image: (i: number) => string;
        action: (i: number, what: string) => string;
        list: (name: string) => string;
        alt: (name: string, i: number) => string;
        pickAdd: string;
        pickReplace: string;
        moved: (i: number, to: number) => string;
        coverSet: (i: number) => string;
        removed: (i: number, total: number) => string;
        coverNow: (i: number) => string;
        replaced: (i: number) => string;
        uploaded: (i: number, total: number) => string;
        replaceFailed: (i: number) => string;
        missed: (done: number, missed: number, total: number) => string;
        busy: string;
        notPhoto: string;
        notPhotoDetail: (kinds?: string) => string;
        unreadable: string;
        unreadableDetail: string;
        overLimit: string;
        overLimitDetail: (limit: number) => string;
        failed: string;
        saveFailed: string;
        retry: string;
        retryOne: (file: string) => string;
        dismiss: string;
        dismissOne: (file: string) => string;
        reload: string;
        reloaded: string;
        landed: (landed: number, total: number) => string;
        removeTitle: (i: number) => string;
        removeBody: string;
        removeCoverMoves: (i: number) => string;
        cancel: string;
        empty: string;
    };
    chart: {
        total: string;
        period: string;
        legend: string;
    };
    gantt: {
        task: string;
        start: string;
        end: string;
        progress: string;
        schedule: string;
        month: (m: number) => string;
    };
    confirm: {
        close: string;
        abort: string;
        aborting: string;
        pending: string;
        irreversible: string;
        race: string;
        typeLabel: (text: string) => string;
        typeMismatch: string;
        describe: (action: string) => string;
    };
    form: {
        save: string;
        cancel: string;
        pending: string;
        close: string;
        closeOf: (title: string) => string;
        leaveTitle: string;
        leaveBody: string;
        leaveStay: string;
        leaveGo: string;
    };
    drawer: {
        close: (title: string) => string;
        menuOpen: string;
        menuClose: string;
        reset: string;
        result: (count: number) => string;
        applied: (count: number) => string;
    };
    stickyBar: {
        expand: string;
        collapse: string;
        list: string;
        clear: string;
        remove: string;
        removeNamed: (name: string) => string;
        less: (name: string) => string;
        more: (name: string) => string;
        locked: (name: string, reason: string) => string;
        changed: (count: number) => string;
    };
    leave: {
        title: string;
        body: string;
        stay: string;
        go: string;
    };
    menu: {
        label: string;
        empty: string;
    };
    rowMenu: {
        label: (name: string) => string;
    };
    pageHead: {
        more: string;
    };
    toast: {
        region: string;
        close: string;
        pending: string;
    };
    alert: {
        kind: {
            info: string;
            success: string;
            warning: string;
            danger: string;
        };
        remove: string;
        removeNamed: (name: string) => string;
        removeAll: (count: number) => string;
        reload: string;
    };
    errorSummary: {
        title: (count: number) => string;
        hint: string;
        item: (label: string, message: string) => string;
    };
    command: {
        retry: string;
        failed: string;
        failedBody: string;
        refresh: string;
    };
    empty: {
        reset: string;
        firstPage: string;
        value: string;
    };
    errorState: {
        "404": {
            title: string;
            description: string;
        };
        "403": {
            title: string;
            description: string;
        };
        "500": {
            title: string;
            description: string;
        };
        unknown: string;
        prefix: (code: string) => string;
        home: string;
        previous: string;
    };
    countBadge: {
        label: (count: number) => string;
        max: (max: number) => string;
    };
    skeleton: {
        label: string;
        of: (what: string) => string;
    };
    nav: {
        loading: string;
        main: string;
        skip: string;
        open: string;
        close: string;
        dialog: string;
        collapse: string;
        expand: string;
    };
    progress: {
        uploading: (name: string) => string;
    };
    busyNote: {
        steps: (a: number, b: number) => string;
        elapsed: (s: number) => string;
        abort: string;
        aborting: string;
    };
    mark: {
        yes: string;
        no: string;
    };
    breadcrumb: string;
    stepper: {
        label: string;
        done: string;
        now: string;
        error: string;
        todo: string;
    };
    prevNext: {
        label: string;
        prev: string;
        next: string;
        of: (value: number, total: number) => string;
    };
    footer: {
        label: string;
    };
    userMenu: string;
    userMenuFor: (name: string) => string;
    price: {
        won: (value: number) => string;
    };
    quote: {
        gone: string;
    };
    conversation: {
        pending: string;
    };
    codeBlock: {
        copyName: (lang: string) => string;
    };
    format: {
        number: (v: number) => string;
    };
};
/** 서버 컴포넌트가 기본 글을 그릴 때 — 글 하나만 클라이언트로 */
export declare function CopyText({ pick, }: {
    pick: "link.newTab" | "emptyValue" | "filter.on" | "filter.off";
}): import("react").JSX.Element;
