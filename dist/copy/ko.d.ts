export declare const ko: {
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
        /** 연달아 누른 뒤 쉬는 동안 보이는 글(W2 D2 71) — 「다시 시도」보다 짧아 폭이 그대로 */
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
        /** 선택 칸의 이름 뒤에 읽기만 하는 글 — 단추 역할에는 aria-required · aria-readonly를 쓸 수 없다 */
        required: string;
        readOnly: string;
        /** 오류 상태 — NVDA가 다른 칸에서 말하는 「입력 오류」와 같은 말 */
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
    /** 필터 단추(36 FilterPick) — 판 이름 · 판 아래 해제 줄 */
    filter: {
        pick: (label: string) => string;
        clearOne: (label: string) => string;
        /** 필터 판 체크 줄(링크)의 켜짐 · 꺼짐 — 켜짐을 aria-current로만 알려 꺼짐이 들리지 않았다(결정 174 B5) */
        on: string;
        off: string;
    };
    /** 필터 서랍(36 FilterDrawer) — 58의 drawer.*와 따로(05 50-25) */
    filterDrawer: {
        label: string;
        result: string;
        reset: string;
        undo: string;
        applied: (count: number) => string;
        /** 걸린 것이 있을 때 서랍 단추의 이름 — 「필터, 적용된 필터 n개」(보이는 글 + 읽는 글) */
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
        /**
         * 날짜 글 dateText의 낱말(빈틈 G9 · 결정 161) — 런타임 ICU에 맡기지 않고 이 글로 셈한다(결정 121).
         * 요일은 일요일부터(Date getUTCDay 차례) 한 글자씩
         */
        weekdays: string;
        /** 월일 꼴 「10월 12일」(G9-1) */
        monthDay: (m: number, d: number) => string;
        /** 긴 꼴 「2026년 10월 12일」(G9-1) · 월일 꼴이 기준 날과 다른 해일 때도(G9-4) */
        long: (y: number, m: number, d: number) => string;
        /** 요일 붙임 「10월 12일(월)」 — 괄호 앞을 붙인다(G9-3 · 국립국어원 문장 부호 소괄호 예 「2014. 12. 19.(금)」) */
        withWeekday: (day: string, weekday: string) => string;
    };
    time: {
        /** 칸 옆 나눔 단추(26 · 결정 104 ①) */
        period: string;
        am: string;
        pm: string;
        /** 시 구획을 읽는 글(aria-valuetext 「오후 2시」 · 「14시」) — 런타임 ICU에 맡기지 않음 */
        hourUnit: string;
        incomplete: string;
        outOfRange: (min?: string, max?: string) => string;
    };
    dateRange: {
        from: string;
        to: string;
        reversed: string;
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
        /** 파일 줄의 다시 시도 단추 이름 — 어느 파일인지(결정 174 C1 · 보이는 「다시 시도」를 담음 2.5.3) */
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
        /** 70 파일r FileValue */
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
        /** 줄 고르기 열의 머리 이름 — 칸의 체크 상자 「전체 선택」이 줄마다 열 머리로 읽히지 않게(결정 174 B9) */
        selectColumn: string;
        selectRow: (name: string) => string;
        /** 좁은 줄 목록의 정렬 메뉴 한 줄 */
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
        /** 101 ListPending(70) — 같은 열쇠를 30과 70이 함께 써서 하나로 모음 */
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
        /** 끌기를 대신하는 단추 묶음 — 막대와 다른 이름 */
        tools: (name: string) => string;
        /** 막대 값 글(aria-valuetext) — 앞 칸 이름 + 몫 */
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
        /** 뿌리의 역할 설명(aria-roledescription — 작성자가 현지화하는 글 · WAI-ARIA 1.2 6.4) */
        carousel: string;
        slide: string;
        prev: string;
        next: string;
        position: string;
        show: (i: number) => string;
        /** 작은 사진 묶음(APG Carousel Grouped — 「Choose slide to display」) */
        picker: string;
        alt: (name: string, i: number, total: number) => string;
    };
    rail: {
        fallback: string;
        /** 초점 받는 가로 스크롤 줄의 이름 */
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
        /** kinds = 앱의 acceptLabel — 없으면 기본 형식 글 */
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
        /** 본문이 없는 확인 창의 설명(alertdialog의 aria-describedby — 화면에는 보이지 않음) */
        describe: (action: string) => string;
    };
    form: {
        save: string;
        cancel: string;
        pending: string;
        close: string;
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
    /** 페이지 틀 행동 줄 — 넘친 보조 행동을 담는 메뉴 단추(결정 161 G3-6) */
    pageHead: {
        more: string;
    };
    toast: {
        region: string;
        close: string;
        pending: string;
    };
    alert: {
        /** 알림 종류 — 아이콘 · 색만으로 알리지 않게 낭독에 말로(결정 174 C13) */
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
    /** 계정 메뉴 단추의 접근 이름 — 보이는 이름을 품는다(WCAG 2.5.3 · 셸 틀 계정 자리 결정 161 G1-4) */
    userMenuFor: (name: string) => string;
    price: {
        won: (value: number) => string;
    };
    quote: {
        gone: string;
    };
    codeBlock: {
        /** 복사 단추가 읽는 이름 — 보이는 글 「복사」를 담는다(WCAG 2.5.3) */
        copyName: (lang: string) => string;
    };
    format: {
        number: (v: number) => string;
    };
};
export type Copy = typeof ko;
