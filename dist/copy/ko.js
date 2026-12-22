// 패키지 컴포넌트의 한국어 기본 글 — 이 파일 한 곳. 앱은 CopyProvider로 통째로 바꾼다(합니다체 · 물결 없음 · 명세 00-공통 6)
const n = (v) => v.toLocaleString("ko-KR");
/** 조사 — 받침이 있으면 a, 없으면 b. rieul이면 「으로/로」처럼 ㄹ 받침을 받침 없음으로 본다(숫자는 읽는 소리로) */
const josa = (w, a, b, rieul = false) => {
    const last = w.at(-1) ?? "";
    if (/\d/.test(last)) {
        // 영 일 이 삼 사 오 육 칠 팔 구
        const has = "013678".includes(last);
        const isRieul = "178".includes(last);
        return w + (has && !(rieul && isRieul) ? a : b);
    }
    const c = last.charCodeAt(0) - 0xac00;
    if (c < 0 || c > 11171)
        return w + b;
    const jong = c % 28;
    return w + (jong > 0 && !(rieul && jong === 8) ? a : b);
};
export const ko = {
    emptyValue: "—",
    action: { cancel: "취소", save: "저장" },
    button: { pending: "처리 중" },
    link: { newTab: "(새 탭)" },
    save: { label: "찜하기", selected: "찜했습니다" },
    copy: {
        label: "복사",
        done: "복사했습니다",
        failed: "복사하지 못했습니다",
    },
    print: { label: "인쇄" },
    back: { label: "뒤로" },
    retry: {
        label: "다시 시도",
        /** 연달아 누른 뒤 쉬는 동안 보이는 글 — 「다시 시도」보다 짧아 너비가 그대로 */
        wait: (s) => `${s}초 뒤`,
        waitName: (name, s) => `${name} — ${s}초 뒤에 누를 수 있습니다`,
    },
    backToTop: { label: "맨 위로" },
    theme: {
        toDark: "다크 모드로 변경",
        toLight: "라이트 모드로 변경",
        system: "시스템 설정",
        light: "라이트",
        dark: "다크",
        label: "화면 모드",
        current: (v) => `화면 모드: ${v}`,
    },
    // ── 10 버튼 · 선택
    select: {
        placeholder: "선택해 주십시오",
        empty: "항목이 없습니다",
        /** 선택 필드의 이름 뒤에 읽기만 하는 글 — 버튼 역할에는 aria-required · aria-readonly를 쓸 수 없다 */
        required: "필수",
        readOnly: "읽기 전용",
        /** 오류 상태 — NVDA가 다른 필드에서 말하는 「입력 오류」와 같은 말 */
        invalid: "입력 오류",
    },
    sort: { label: "정렬", change: "정렬 변경" },
    combo: {
        empty: "일치하는 항목이 없습니다",
        open: (label) => `${label} 옵션 열기`.trim(),
        clear: (label) => `${label} 선택 해제`.trim(),
    },
    multi: { separator: ", " },
    /** 필터 버튼(36 FilterPick) — 패널 이름 · 패널 아래 해제 항목 */
    filter: {
        pick: (label) => `${label} 필터`,
        clearOne: (label) => `${label} 필터 해제`,
        /** 필터 패널 체크 항목(링크)의 켜짐 · 꺼짐 — 켜짐을 aria-current로만 알려 꺼짐이 들리지 않았다 */
        on: "선택됨",
        off: "선택 안 됨",
    },
    /** 필터 드로어(36 FilterDrawer) — 58의 drawer.*와 따로(05 50-25) */
    filterDrawer: {
        label: "필터",
        result: "결과 보기",
        reset: "초기화",
        undo: "실행 취소",
        applied: (count) => `적용된 필터 ${n(count)}개`,
        /** 걸린 것이 있을 때 드로어 버튼의 이름 — 「필터, 적용된 필터 n개」(보이는 글 + 읽는 글) */
        named: (label, count) => `${label}, 적용된 필터 ${n(count)}개`,
        close: (label) => `${label} 닫기`,
    },
    filterChips: {
        applied: "적용된 필터",
        removeOne: (label) => `${label} 필터 해제`,
        clear: "필터 초기화",
        undo: "실행 취소",
        result: "결과",
        all: "전체",
        unit: "건",
    },
    iconButton: {
        pendingName: (label, pending) => `${label} — ${pending}`,
    },
    saveToggle: {
        itemName: (item, label) => `${item} ${label}`,
    },
    copyButton: {
        resultName: (name, result) => `${name} — ${result}`,
    },
    // ── 10 끝
    // ── 20 입력
    field: {
        optional: " (선택)",
        phoneHint: "0으로 시작하는 전화번호를 입력해 주십시오. 하이픈(-)을 포함하지 않고 입력하셔도 정상적으로 접수됩니다.",
    },
    amount: {
        notInteger: "숫자만 입력해 주십시오. 소수점과 글자는 쓸 수 없습니다.",
        notDecimal: (v) => `숫자만 입력해 주십시오. 소수 ${n(v)}째 자리까지 쓸 수 있습니다.`,
        tooLong: (v) => `숫자 ${n(v)}자리까지 입력할 수 있습니다.`,
        noNegative: "0 이상의 숫자를 입력해 주십시오.",
    },
    quantity: {
        label: (name) => `『${name}』 수량(묶음)`,
        decrease: (name) => `『${name}』 수량 줄이기`,
        decreaseAtMin: (name, min) => `『${name}』 수량 줄이기 — 최소 주문 수량 ${n(min)}묶음이라 더 줄일 수 없습니다`,
        increase: (name) => `『${name}』 수량 늘리기`,
        decreaseLabel: (label) => `${label} 줄이기`,
        decreaseLabelAtMin: (label, min) => `${label} 줄이기 — 최소 주문 수량 ${n(min)}묶음이라 더 줄일 수 없습니다`,
        increaseLabel: (label) => `${label} 늘리기`,
        placeholder: "수량",
        notNumber: "수량을 숫자로 입력해 주십시오",
        snappedToStep: (step, v) => `주문 단위 ${n(step)}묶음에 맞춰 ${n(v)}묶음으로 변경했습니다`,
        snappedToMin: (min, v) => `최소 주문 수량 ${n(min)}묶음에 맞춰 ${n(v)}묶음으로 변경했습니다`,
        snappedToMax: (max, v) => `최대 주문 수량 ${n(max)}묶음에 맞춰 ${n(v)}묶음으로 변경했습니다`,
        hint: (min, step) => `최소 ${n(min)}묶음 · ${n(step)}묶음 단위`,
    },
    date: {
        openCalendar: "달력 열기",
        range: (min, max) => min && max
            ? `${min} - ${max} 사이에서 선택합니다.`
            : min
                ? `${min}부터 선택합니다.`
                : `${max}까지 선택합니다.`,
        outOfRange: (min, max) => min && max
            ? `${min} - ${max} 사이의 날짜를 입력해 주십시오`
            : min
                ? `${min}부터의 날짜를 입력해 주십시오`
                : `${max}까지의 날짜를 입력해 주십시오`,
        incomplete: "날짜를 모두 입력해 주십시오",
        today: "오늘",
        /**
         * 날짜 글 dateText의 낱말 — 런타임 ICU에 맡기지 않고 이 글로 계산한다.
         * 요일은 일요일부터(Date getUTCDay 차례) 한 글자씩
         */
        weekdays: "일월화수목금토",
        /** 달 제목 「2026년 12월」(범위 달력의 달마다) */
        month: (y, m) => `${y}년 ${m}월`,
        /** 월일 형식 「10월 12일」 */
        monthDay: (m, d) => `${m}월 ${d}일`,
        /** 긴 형식 「2026년 10월 12일」 · 월일 형식이 기준 날과 다른 해일 때도 */
        long: (y, m, d) => `${y}년 ${m}월 ${d}일`,
        /** 요일 붙임 「10월 12일(월)」 — 괄호 앞을 붙인다(국립국어원 문장 부호 소괄호 예 「2014. 12. 19.(금)」) */
        withWeekday: (day, weekday) => `${day}(${weekday})`,
    },
    time: {
        /** 필드 옆 나눔 버튼(26) */
        period: "오전 · 오후",
        am: "오전",
        pm: "오후",
        /** 시 세그먼트를 읽는 글(aria-valuetext 「오후 2시」 · 「14시」) — 런타임 ICU에 맡기지 않음 */
        hourUnit: "시",
        incomplete: "시각을 모두 입력해 주십시오",
        outOfRange: (min, max) => min && max
            ? `${min} - ${max} 사이의 시각을 입력해 주십시오`
            : min
                ? `${min}부터의 시각을 입력해 주십시오`
                : `${max}까지의 시각을 입력해 주십시오`,
    },
    dateRange: {
        from: "시작일",
        to: "종료일",
        reversed: "시작일이 종료일보다 늦습니다.",
        /** 범위 한 칸(DateRangePicker) — 창 안 미리 정한 범위 목록 이름 · 적용 버튼 · 한쪽만 고른 채 적용 */
        presets: "미리 정한 범위",
        apply: "적용",
        incomplete: "시작일과 종료일을 모두 입력해 주십시오",
    },
    count: {
        value: (v, max) => `${n(v)} / ${n(max)}`,
        over: (v, max) => `${n(max)}자를 넘었습니다. ${n(v)}자입니다.`,
        ok: (max) => `${n(max)}자 안입니다.`,
    },
    address: {
        zip: "우편번호",
        address: "주소",
        detail: "상세 주소",
        detailHelp: "동 · 층 · 호",
        search: "우편번호 검색",
        locked: "우편번호 검색",
        filled: "우편번호 검색으로 채워집니다",
        digits: "숫자 5자리",
        failed: "우편번호 검색을 불러오지 못했습니다. 우편번호와 주소를 직접 입력해 주십시오.",
        zipRequired: "「우편번호 검색」으로 우편번호를 넣어 주십시오(숫자 5자리).",
        addressRequired: "주소를 입력해 주십시오",
    },
    file: {
        choose: "파일 선택",
        change: "변경",
        empty: "선택한 파일 없음",
        current: (name) => `업로드한 파일: ${name}`,
        chosen: (name) => `선택한 파일: ${name}`,
        remove: (label) => `선택한 파일 삭제 — ${label}`,
        removeOne: (name) => `${name} 삭제`,
        /** 파일 항목의 다시 시도 버튼 이름 — 어느 파일인지(보이는 「다시 시도」를 담음 2.5.3) */
        retryOne: (name) => `${name} 다시 시도`,
        wrongType: (kinds, name) => `${kinds} 파일만 첨부할 수 있습니다 — 「${name}」`,
        tooBig: (max, name, size) => `${max}보다 큰 파일은 첨부할 수 없습니다 — 「${name}」 ${size}`,
        blank: (name) => `빈 파일은 첨부할 수 없습니다 — 「${name}」`,
        folder: (name) => `폴더는 첨부할 수 없습니다 — 「${name}」`,
        onlyOne: "파일은 하나만 첨부할 수 있어 첫 파일을 선택했습니다.",
        required: "파일을 선택해 주십시오",
        again: "파일을 다시 선택해 주십시오",
        drop: "여기에 놓으면 선택합니다",
        reading: (name) => `${name} 읽는 중…`,
        uploading: (v) => `업로드 중 ${n(v)}%`,
        uploadingAny: "업로드 중",
        progress: (name) => `${name} 업로드 중`,
        done: (name) => `${name} 업로드를 마쳤습니다`,
        failed: (name, why) => `${name} — ${why}`,
        list: "파일 목록",
        cancel: "취소",
        cancelOne: (name) => `${name} 업로드 취소`,
        preview: "미리보기",
        previewOne: (name) => `${name} 미리보기`,
        replace: "교체",
        replaceOne: (name) => `${name} 교체`,
        /** 70 파일r FileValue */
        none: "파일 없음",
        locked: "볼 권한이 없습니다",
    },
    search: {
        submit: "검색",
        clear: "검색어 삭제",
        fieldLabel: "검색 종류",
    },
    password: {
        reveal: "비밀번호 보기",
        revealOf: (label) => `${label} 보기`,
    },
    bank: {
        label: "은행",
        placeholder: "은행 선택",
        other: "기타(직접 입력)",
        otherLabel: "은행 이름",
        otherHelp: "목록에 없는 은행 — 「기타: 은행 이름」으로 저장합니다.",
        required: "은행을 선택해 주십시오",
        otherRequired: "은행 이름을 입력해 주십시오",
    },
    // ── 20 끝
    // ── 30 표와 목록
    table: {
        more: "더보기",
        empty: "표시할 항목이 없습니다",
        loadingLabel: (label) => `${label} — 불러오는 중`,
        loadingStatus: (label) => `${label} — 불러오는 중입니다.`,
        loaded: (label, count) => `${label} — ${n(count)}건`,
        selectAll: "전체 선택",
        /** 행 고르기 열의 헤더 이름 — 셀의 체크 상자 「전체 선택」이 행마다 열 헤더로 읽히지 않게 */
        selectColumn: "선택",
        selectRow: (name) => `${name} 선택`,
        /** 좁은 리스트의 정렬 메뉴 한 항목 */
        sortBy: (label, ascending) => `${label} ${ascending ? "오름차순" : "내림차순"}`,
    },
    pagination: {
        label: "페이지 이동",
        prev: "이전",
        next: "다음",
        pageSuffix: " 페이지",
        page: (v) => `${n(v)} 페이지`,
        summary: (a, b, total, unit) => `${n(a)}-${n(b)} / ${n(total)}${unit}`,
        missing: (total, unit) => `없는 페이지 · 전체 ${n(total)}${unit}`,
        of: (count) => `전체 ${n(count)}페이지 중 `,
        unit: "건",
        size: "페이지당 행 수",
        sizeOption: (v) => `${n(v)}행씩`,
        firstPage: "첫 페이지로",
    },
    list: {
        /** 101 ListPending(70) — 같은 열쇠를 30과 70이 함께 써서 하나로 모음 */
        pending: "목록을 불러오는 중",
        unread: "안 읽음",
        emptyNone: "표시할 항목이 없습니다",
        emptyMissing: "없는 페이지입니다",
        firstPage: "첫 페이지로",
    },
    lineCard: {
        remove: "삭제",
        removeLabel: (name) => `『${name}』 삭제`,
        removed: (name) => `『${name}』 상품을 삭제했습니다.`,
        undo: "실행 취소",
        retry: "다시 시도",
        amount: "금액",
        removeFailed: "삭제하지 못했습니다",
        undoFailed: "실행 취소하지 못했습니다",
        restored: "복원했습니다",
    },
    undo: {
        remove: "삭제",
        removeLabel: (label) => `『${label}』 삭제`,
        undo: "실행 취소",
        undoLabel: (label) => `『${label}』 실행 취소`,
        removed: (label) => `『${label}』 항목을 삭제했습니다.`,
        restored: "복원했습니다",
    },
    timeline: { empty: "아직 기록이 없습니다.", activity: "활동" },
    editTable: {
        cellLabel: (row, col) => `${row} ${col}`,
        saved: "저장함",
        saving: "저장 중",
        failed: "저장하지 못했습니다",
        retry: "다시 시도",
    },
    compare: {
        item: "항목",
        result: "비교",
        different: "다름",
        same: "같음",
        onlyOne: "한쪽에 없음",
    },
    // ── 30 끝
    // ── 40 카드 · 사진 · 배치 · 차트
    disclosure: {
        expand: "펼치기",
        collapse: "접기",
        expandLabel: (name) => `${name} 펼치기`,
        collapseLabel: (name) => `${name} 접기`,
    },
    stat: {
        unit: "건",
        share: (n) => `전체의 ${n}%`,
    },
    edit: {
        label: "수정",
        editLabel: (title) => `${title} 수정`,
        cancel: "취소",
        save: "저장",
        saving: "저장 중",
        hiddenValue: "보안을 위해 표시하지 않습니다",
        failed: "저장하지 못했습니다",
        failedText: "잠시 뒤 다시 시도해 주십시오.",
    },
    activity: { title: "활동", empty: "아직 기록이 없습니다." },
    splitPane: {
        label: "패널 너비 조절",
        /** 끌기를 대신하는 버튼 그룹 — 스플리터와 다른 이름 */
        tools: (name) => `${name} 버튼`,
        /** 스플리터 값 텍스트(aria-valuetext) — 앞 패널 이름 + 비율 */
        value: (pane, v) => `${pane} ${v}%`,
        startPane: "왼쪽 패널",
        start: "왼쪽 넓게",
        even: "반반",
        end: "오른쪽 넓게",
    },
    // 사진 89-92 · 차트 97-99
    photo: {
        failed: (alt) => `${alt} — 불러오지 못했습니다`,
        pending: "이미지 준비 중",
    },
    gallery: {
        label: (name) => `${name} 이미지`,
        /** 루트의 역할 설명(aria-roledescription — 작성자가 현지화하는 글 · WAI-ARIA 1.2 6.4) */
        carousel: "슬라이드",
        slide: "이미지",
        prev: "이전 이미지",
        next: "다음 이미지",
        position: "이미지 ",
        show: (i) => `이미지 ${i} 보기`,
        /** 작은 사진 그룹(APG Carousel Grouped — 「Choose slide to display」) */
        picker: "표시할 이미지 선택",
        alt: (name, i, total) => `${name} — 이미지 ${i}/${total}`,
    },
    rail: {
        fallback: "슬라이드",
        /** 포커스 받는 가로 스크롤 목록의 이름 */
        list: (name) => `${name} 목록`,
        prev: (name) => `${name} 이전`,
        next: (name) => `${name} 다음`,
        pages: (name) => `${name} 페이지`,
        page: (i) => `${i}페이지 보기`,
    },
    photoManager: {
        title: "이미지",
        description: "첫 이미지가 대표가 되고, 「대표 지정」은 순서를 변경하지 않습니다. 누를 때마다 바로 저장합니다.",
        upload: "이미지 업로드",
        uploading: "업로드 중",
        count: (v, limit) => `${n(v)} / ${n(limit)}장`,
        full: (limit) => `이미지는 ${n(limit)}장까지입니다. 하나를 삭제하면 더 업로드할 수 있습니다.`,
        up: "위로",
        down: "아래로",
        first: "대표 지정",
        replace: "변경",
        remove: "삭제",
        cover: "대표",
        image: (i) => `이미지 ${i}`,
        action: (i, what) => `이미지 ${i} ${what}`,
        list: (name) => `${name} 이미지`,
        alt: (name, i) => `${name} 이미지 ${i}`,
        pickAdd: "업로드할 이미지 선택",
        pickReplace: "변경할 이미지 선택",
        moved: (i, to) => `${josa(`이미지 ${i}`, "을", "를")} ${to}번째로 이동했습니다`,
        coverSet: (i) => `${josa(`이미지 ${i}`, "을", "를")} 대표로 지정했습니다`,
        removed: (i, total) => `${josa(`이미지 ${i}`, "을", "를")} 삭제했습니다(총 ${n(total)}장)`,
        coverNow: (i) => ` · 대표는 이미지 ${i}`,
        replaced: (i) => `${josa(`이미지 ${i}`, "을", "를")} 변경했습니다`,
        uploaded: (i, total) => `${josa(`이미지 ${i}`, "을", "를")} 업로드했습니다(총 ${n(total)}장)`,
        replaceFailed: (i) => `${josa(`이미지 ${i}`, "을", "를")} 변경하지 못했습니다`,
        missed: (done, missed, total) => done
            ? `이미지 ${n(done)}장을 업로드하고 ${n(missed)}장은 업로드하지 못했습니다(총 ${n(total)}장)`
            : `이미지 ${n(missed)}장을 업로드하지 못했습니다(총 ${n(total)}장)`,
        busy: "이미지를 저장하는 중입니다. 끝난 뒤 다시 눌러 주십시오.",
        notPhoto: "업로드할 수 없는 형식입니다",
        /** kinds = 앱의 acceptLabel — 없으면 기본 형식 글 */
        notPhotoDetail: (kinds) => kinds
            ? `${josa(kinds, "으로", "로", true)} 업로드해 주십시오.`
            : "JPG · PNG로 업로드해 주십시오(WebP도 됩니다).",
        unreadable: "이미지를 읽지 못했습니다",
        unreadableDetail: "파일이 깨졌거나 이미지가 아닙니다.",
        overLimit: "최대 장수를 넘어 업로드하지 않았습니다",
        overLimitDetail: (limit) => `이미지는 ${n(limit)}장까지입니다. 하나를 삭제한 뒤 다시 업로드해 주십시오.`,
        failed: "업로드하지 못했습니다",
        saveFailed: "저장하지 못했습니다",
        retry: "다시 업로드",
        retryOne: (file) => `${file} 다시 업로드`,
        dismiss: "닫기",
        dismissOne: (file) => `${file} 알림 닫기`,
        reload: "새로고침",
        reloaded: "이미지 목록을 새로고침했습니다",
        landed: (landed, total) => `연결이 끊긴 동안 이미지 ${n(landed)}장이 이미 저장되었습니다(총 ${n(total)}장)`,
        removeTitle: (i) => `${josa(`이미지 ${i}`, "을", "를")} 삭제하시겠습니까?`,
        removeBody: "삭제한 이미지는 복구할 수 없습니다.",
        removeCoverMoves: (i) => ` 대표 이미지가 ${josa(`이미지 ${i}`, "으로", "로", true)} 변경됩니다.`,
        cancel: "닫기",
        empty: "이미지가 없습니다.",
    },
    chart: { total: "전체", period: "기간", legend: "범례" },
    gantt: {
        task: "작업",
        start: "시작",
        end: "종료",
        progress: "진행",
        schedule: "일정",
        month: (m) => `${m}월`,
    },
    // ── 40 끝
    // ── 50 다이얼로그 · 알림 · 상태
    confirm: {
        close: "닫기",
        abort: "중단",
        aborting: "중단하는 중",
        pending: "처리 중",
        irreversible: "이 작업은 되돌릴 수 없습니다.",
        race: "그사이 다른 사람이 먼저 할 수 있습니다.",
        typeLabel: (text) => `확인을 위해 「${text}」을(를) 입력해 주십시오`,
        typeMismatch: "입력한 내용이 일치하지 않습니다. 같은 내용을 입력해 주십시오.",
        /** 본문이 없는 확인 다이얼로그의 설명(alertdialog의 aria-describedby — 화면에는 보이지 않음) */
        describe: (action) => `「${action}」을(를) 누르면 진행합니다.`,
    },
    form: {
        save: "저장",
        cancel: "취소",
        pending: "저장 중",
        close: "창 닫기",
        /** × 이름 — 제목이 글일 때(58 드로어의 drawer.close와 같은 패턴) */
        closeOf: (title) => `${title} 닫기`,
        leaveTitle: "이 창을 닫으시겠습니까?",
        leaveBody: "입력한 내용은 저장되지 않습니다.",
        leaveStay: "계속 입력",
        leaveGo: "닫기",
    },
    drawer: {
        close: (title) => `${title} 닫기`,
        menuOpen: "메뉴 열기",
        menuClose: "메뉴 닫기",
        reset: "초기화",
        result: (count) => `${n(count)}개 보기`,
        applied: (count) => `적용된 필터 ${n(count)}개`,
    },
    stickyBar: {
        expand: "선택한 품목 보기",
        collapse: "선택한 품목 접기",
        list: "선택한 품목",
        clear: "전체 비우기",
        remove: "품목 제거",
        removeNamed: (name) => `『${name}』 품목 제거`,
        less: (name) => `『${name}』 선택한 수량 줄이기`,
        more: (name) => `『${name}』 선택한 수량 늘리기`,
        locked: (name, reason) => `${name} — ${reason}`,
        changed: (count) => `바뀐 곳 ${n(count)}`,
    },
    leave: {
        title: "이 화면을 떠나시겠습니까?",
        body: "입력한 내용이 사라집니다.",
        stay: "계속 입력",
        go: "떠나기",
    },
    menu: { label: "메뉴", empty: "항목이 없습니다" },
    rowMenu: { label: (name) => `『${name}』 행 메뉴` },
    /** 페이지 템플릿 액션 바 — 넘친 보조 액션을 담는 메뉴 버튼 */
    pageHead: { more: "더보기" },
    toast: { region: "알림", close: "알림 닫기", pending: "처리하는 중" },
    alert: {
        /** 얼럿 종류 — 아이콘 · 색만으로 알리지 않게 낭독에 말로 */
        kind: { info: "정보", success: "성공", warning: "주의", danger: "오류" },
        remove: "제거",
        removeNamed: (name) => `『${name}』 품목 제거`,
        removeAll: (count) => `담지 못한 품목 ${n(count)}개 제거`,
        reload: "새로고침",
    },
    errorSummary: {
        title: (count) => `입력을 확인해 주십시오 (${n(count)})`,
        hint: "항목을 누르면 해당 입력란으로 이동합니다.",
        item: (label, message) => `${label} — ${message}`,
    },
    command: {
        retry: "다시 시도",
        failed: "처리하지 못했습니다",
        failedBody: "잠시 뒤 다시 시도해 주십시오.",
        refresh: "화면 새로고침",
    },
    empty: { reset: "필터 초기화", firstPage: "첫 페이지로", value: "값 없음" },
    errorState: {
        "404": {
            title: "페이지를 찾을 수 없습니다",
            description: "주소가 바뀌었거나 삭제된 페이지입니다.",
        },
        "403": {
            title: "이 페이지를 볼 권한이 없습니다",
            description: "관리자에게 권한을 요청해 주십시오.",
        },
        "500": {
            title: "잠시 문제가 생겼습니다",
            description: "다시 시도해도 같으면 관리자에게 알려 주십시오.",
        },
        unknown: "문제가 생겼습니다",
        prefix: (code) => `오류 ${code} — `,
        home: "홈으로",
        previous: "이전 페이지",
    },
    countBadge: {
        label: (count) => `${n(count)}개`,
        max: (max) => `${max}+`,
    },
    skeleton: {
        label: "불러오는 중입니다",
        of: (what) => `${what} 불러오는 중입니다.`,
    },
    nav: {
        loading: "페이지를 불러오는 중입니다",
        main: "주 메뉴",
        skip: "본문 바로 가기",
        open: "메뉴 열기",
        close: "메뉴 닫기",
        dialog: "메뉴",
        collapse: "메뉴 접기",
        expand: "메뉴 펼치기",
    },
    progress: { uploading: (name) => `${name} 업로드 중` },
    busyNote: {
        steps: (a, b) => `${b}단계 중 ${a}단계`,
        elapsed: (s) => `${s}초 경과`,
        abort: "중단",
        aborting: "중단하는 중",
    },
    mark: { yes: "있음", no: "없음" },
    // ── 50 끝
    // ── 60 이동 · 글
    breadcrumb: "현재 위치",
    stepper: {
        label: "진행 단계",
        done: "완료",
        now: "지금",
        error: "확인 필요",
        todo: "아직",
    },
    prevNext: {
        label: "항목 이동",
        prev: "이전",
        next: "다음",
        of: (value, total) => `${n(value)} / ${n(total)}`,
    },
    footer: { label: "하단 메뉴" },
    userMenu: "사용자 메뉴",
    /** 계정 메뉴 버튼의 접근 가능한 이름 — 보이는 이름을 품는다(WCAG 2.5.3 · 셸 템플릿 계정 슬롯) */
    userMenuFor: (name) => `사용자 메뉴: ${name}`,
    price: { won: (value) => `${n(value)}원` },
    quote: { gone: "원문이 삭제되었습니다." },
    conversation: { pending: "답을 만드는 중입니다" },
    codeBlock: {
        /** 복사 버튼이 읽는 이름 — 보이는 글 「복사」를 담는다(WCAG 2.5.3) */
        copyName: (lang) => `${lang} 코드 복사`,
    },
    // ── 60 끝
    // ── 70 화면 템플릿
    // ── 70 끝
    format: { number: n },
};
