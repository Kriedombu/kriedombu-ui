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
        /** 연달아 누른 뒤 쉬는 동안 보이는 글 — 「다시 시도」보다 짧아 너비가 그대로 */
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
        /** 선택 필드의 이름 뒤에 읽기만 하는 글 — 버튼 역할에는 aria-required · aria-readonly를 쓸 수 없다 */
        required: string;
        readOnly: string;
        /** 오류 상태 — NVDA가 다른 필드에서 말하는 「입력 오류」와 같은 말 */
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
    /** 필터 버튼(36 FilterPick) — 패널 이름 · 패널 아래 해제 항목 */
    filter: {
        pick: (label: string) => string;
        clearOne: (label: string) => string;
        /** 필터 패널 체크 항목(링크)의 켜짐 · 꺼짐 — 켜짐을 aria-current로만 알려 꺼짐이 들리지 않았다 */
        on: string;
        off: string;
    };
    /** 필터 드로어(36 FilterDrawer) — 58의 drawer.*와 따로(05 50-25) */
    filterDrawer: {
        label: string;
        result: string;
        reset: string;
        undo: string;
        applied: (count: number) => string;
        /** 걸린 것이 있을 때 드로어 버튼의 이름 — 「필터, 적용된 필터 n개」(보이는 글 + 읽는 글) */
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
         * 날짜 글 dateText의 낱말 — 런타임 ICU에 맡기지 않고 이 글로 계산한다.
         * 요일은 일요일부터(Date getUTCDay 차례) 한 글자씩
         */
        weekdays: string;
        /** 달 제목 「2026년 12월」(범위 달력의 달마다) */
        month: (y: number, m: number) => string;
        /** 월일 형식 「10월 12일」 */
        monthDay: (m: number, d: number) => string;
        /** 긴 형식 「2026년 10월 12일」 · 월일 형식이 기준 날과 다른 해일 때도 */
        long: (y: number, m: number, d: number) => string;
        /** 요일 붙임 「10월 12일(월)」 — 괄호 앞을 붙인다(국립국어원 문장 부호 소괄호 예 「2014. 12. 19.(금)」) */
        withWeekday: (day: string, weekday: string) => string;
    };
    time: {
        /** 필드 옆 나눔 버튼(26) */
        period: string;
        am: string;
        pm: string;
        /** 시 세그먼트를 읽는 글(aria-valuetext 「오후 2시」 · 「14시」) — 런타임 ICU에 맡기지 않음 */
        hourUnit: string;
        incomplete: string;
        outOfRange: (min?: string, max?: string) => string;
    };
    dateRange: {
        from: string;
        to: string;
        reversed: string;
        /** 범위 한 칸(DateRangePicker) — 창 안 미리 정한 범위 목록 이름 · 적용 버튼 · 한쪽만 고른 채 적용 */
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
        /** 파일 항목의 다시 시도 버튼 이름 — 어느 파일인지(보이는 「다시 시도」를 담음 2.5.3) */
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
        /** 행 고르기 열의 헤더 이름 — 셀의 체크 상자 「전체 선택」이 행마다 열 헤더로 읽히지 않게 */
        selectColumn: string;
        selectRow: (name: string) => string;
        /** 좁은 리스트의 정렬 메뉴 한 항목 */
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
        /** 끌기를 대신하는 버튼 그룹 — 스플리터와 다른 이름 */
        tools: (name: string) => string;
        /** 스플리터 값 텍스트(aria-valuetext) — 앞 패널 이름 + 비율 */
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
        /** 루트의 역할 설명(aria-roledescription — 작성자가 현지화하는 글 · WAI-ARIA 1.2 6.4) */
        carousel: string;
        slide: string;
        prev: string;
        next: string;
        position: string;
        show: (i: number) => string;
        /** 작은 사진 그룹(APG Carousel Grouped — 「Choose slide to display」) */
        picker: string;
        alt: (name: string, i: number, total: number) => string;
    };
    rail: {
        fallback: string;
        /** 포커스 받는 가로 스크롤 목록의 이름 */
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
        /** 본문이 없는 확인 다이얼로그의 설명(alertdialog의 aria-describedby — 화면에는 보이지 않음) */
        describe: (action: string) => string;
    };
    form: {
        save: string;
        cancel: string;
        pending: string;
        close: string;
        /** × 이름 — 제목이 글일 때(58 드로어의 drawer.close와 같은 패턴) */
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
    /** 페이지 템플릿 액션 바 — 넘친 보조 액션을 담는 메뉴 버튼 */
    pageHead: {
        more: string;
    };
    toast: {
        region: string;
        close: string;
        pending: string;
    };
    alert: {
        /** 얼럿 종류 — 아이콘 · 색만으로 알리지 않게 낭독에 말로 */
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
    /** 계정 메뉴 버튼의 접근 가능한 이름 — 보이는 이름을 품는다(WCAG 2.5.3 · 셸 템플릿 계정 슬롯) */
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
        /** 복사 버튼이 읽는 이름 — 보이는 글 「복사」를 담는다(WCAG 2.5.3) */
        copyName: (lang: string) => string;
    };
    format: {
        number: (v: number) => string;
    };
};
export type Copy = typeof ko;
