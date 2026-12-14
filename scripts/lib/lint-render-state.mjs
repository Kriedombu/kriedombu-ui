// 레포 안 컴포넌트 린트 kui-local/render-state(결정 154) — 그리는 중에도 호출하는 useState 갱신 함수를 그리기 밖(사건 · 효과 · 전달)에서도 쓰면 실패.
// 그런 상태는 useRenderState(components/core/render-state.ts — useReducer 위)로. useState의 미리 계산(eager state)이 버려진 그리기가 남긴
// lastRenderedState와 비교해 바깥 갱신을 삼킨다(NavProgress 뒤로 가기 — 리눅스 기계 firefox · React #14852 · #22445). 앱 컴포지션 린트(kriedombu-ui/eslint)에는 넣지 않는다
const FN = new Set([
  "FunctionDeclaration",
  "FunctionExpression",
  "ArrowFunctionExpression",
])
const fnOf = (n) => {
  let p = n.parent
  while (p && !FN.has(p.type)) p = p.parent
  return p
}
const isUseState = (c) =>
  c?.type === "CallExpression" &&
  ((c.callee.type === "Identifier" && c.callee.name === "useState") ||
    (c.callee.type === "MemberExpression" &&
      c.callee.property.type === "Identifier" &&
      c.callee.property.name === "useState"))

const renderState = {
  meta: {
    type: "problem",
    docs: {
      description:
        "그리는 중에도 바꾸는 상태는 useRenderState — useState의 미리 셈이 버려진 그리기 값과 비교해 바깥 갱신을 삼킨다",
    },
    schema: [],
  },
  create(context) {
    return {
      VariableDeclarator(node) {
        if (node.id.type !== "ArrayPattern" || !isUseState(node.init)) return
        const el = node.id.elements[1]
        if (!el || el.type !== "Identifier") return
        const v = context.sourceCode
          .getDeclaredVariables(node)
          .find((x) => x.name === el.name)
        if (!v) return
        const owner = fnOf(node)
        let render = false
        let outside = false
        for (const r of v.references) {
          const id = r.identifier
          if (id === el) continue
          const call =
            id.parent.type === "CallExpression" && id.parent.callee === id
          if (call && fnOf(id) === owner) render = true
          else outside = true
        }
        if (render && outside)
          context.report({
            node: node.init,
            message: `${el.name}를 그리는 중에도 부르고 그리기 밖에서도 쓴다 — useRenderState(components/core/render-state.ts)로. useState의 미리 셈(eager state)이 버려진 그리기가 남긴 값과 비교해 바깥 갱신을 삼킨다(결정 154)`,
          })
      },
    }
  },
}

// kui-local/sr-gap(결정 174 A) — 공백만 있는 글 마디({" "} · 「{a} {b}」의 가운데)가 {식} 옆에 붙으면 실패.
// 서버 그림은 이웃한 글 마디 사이에 <!-- -->를 끼우고, NVDA + Chromium은 주석 사이의 공백만 있는 마디를 버린다
// (「1Button」 — 리눅스 기계 NVDA 2026.3.2 탐침 tests/sr/gap-probe 24번 · 트리에는 공백이 남아 axe · 트리 검사로는 안 보임).
// 고침: 글 마디 하나(템플릿 글 `${a} ${b}`) · 보이는 칸 사이면 SrGap(components/core/sr-gap.tsx)
const isBlankText = (c) =>
  (c.type === "JSXText" && /^[ \t ]+$/.test(c.value)) ||
  (c.type === "JSXExpressionContainer" &&
    ((c.expression.type === "Literal" &&
      typeof c.expression.value === "string" &&
      /^\s+$/.test(c.expression.value)) ||
      (c.expression.type === "TemplateLiteral" &&
        c.expression.expressions.length === 0 &&
        /^\s+$/.test(c.expression.quasis[0].value.cooked))))
const isExpr = (c) =>
  c?.type === "JSXExpressionContainer" &&
  c.expression.type !== "JSXEmptyExpression" &&
  !isBlankText(c)
// JSX 주석({/* */})과 줄바꿈만 있는 마디(JSX가 버림)는 건너뛰고 옆을 본다
const skip = (c) =>
  (c.type === "JSXExpressionContainer" &&
    c.expression.type === "JSXEmptyExpression") ||
  (c.type === "JSXText" && /^\s*\n\s*$/.test(c.value))
const srGap = {
  meta: {
    type: "problem",
    docs: {
      description:
        "공백만 있는 글 마디를 {식} 옆에 두지 않는다 — 서버 그림의 주석 사이에 끼어 NVDA가 버린다",
    },
    schema: [],
  },
  create(context) {
    const check = (node) => {
      const kids = node.children
      for (let i = 0; i < kids.length; i++) {
        if (!isBlankText(kids[i])) continue
        let p = i - 1
        while (p >= 0 && skip(kids[p])) p--
        let n = i + 1
        while (n < kids.length && skip(kids[n])) n++
        // 옆에 SrGap이 있으면 낭독 경계는 그것이 맡는다(보이는 공백 + 숨긴 경계)
        const gap = (c) =>
          c?.type === "JSXElement" && c.openingElement.name.name === "SrGap"
        if (gap(kids[p]) || gap(kids[n])) continue
        if (isExpr(kids[p]) || isExpr(kids[n]))
          context.report({
            node: kids[i],
            message:
              "공백만 있는 글 마디가 {식} 옆에 있다 — 서버 그림이 사이에 <!-- -->를 끼우고 NVDA가 그 공백을 버려 붙여 읽는다(「1Button」). 글 마디 하나(템플릿 글 `${a} ${b}`)로 · 보이는 셀 사이면 SrGap(components/core/sr-gap.tsx)(결정 174 A)",
          })
      }
    }
    return { JSXElement: check, JSXFragment: check }
  },
}

// kui-local/sr-blank(결정 183 N2) — NVDA 브라우즈 모드가 「빈줄」로 읽는 시각적으로 숨긴 텍스트 패턴을 JSX에서 먼저 막는다(브라우저 그물은 check:a11y 빈줄 — tests/sr-blanks.mjs).
// .kui-sr-only의 앞뒤 공백 의사 요소가 블록 앞뒤나 블록 사이에서 공백만 든 줄이 된다(리눅스 기계 NVDA 2026.3.2 원인 가르기 — banner 12 · chart-bars 16 · chart-area-donut 6).
//   ① className "kui-sr-only" 요소가 블록 태그(div · table · ul …)를 바로 품는다 → className "kui-sr-block"(의사 요소 없음)
//   ② <SrGap />의 양옆(주석 · 줄바꿈 마디를 건넌 가장 가까운 마디)이 블록 태그이거나 없고, 적어도 한쪽이 블록 태그 → 지운다 · 뒤 블록의 글 첫머리로
// 컴포넌트(대문자 이름)는 무엇을 그릴지 몰라 세지 않는다 — 브라우저 그물이 검사한다
const BLOCK_TAGS = new Set([
  "address",
  "article",
  "aside",
  "blockquote",
  "dd",
  "details",
  "dialog",
  "div",
  "dl",
  "dt",
  "fieldset",
  "figcaption",
  "figure",
  "footer",
  "form",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "header",
  "hr",
  "li",
  "main",
  "nav",
  "ol",
  "p",
  "pre",
  "section",
  "table",
  "ul",
])
const tagOf = (c) =>
  c?.type === "JSXElement" && c.openingElement.name.type === "JSXIdentifier"
    ? c.openingElement.name.name
    : null
const isBlockTag = (c) => BLOCK_TAGS.has(tagOf(c) ?? "")
const classOf = (el) => {
  const a = el.openingElement.attributes.find(
    (x) => x.type === "JSXAttribute" && x.name.name === "className"
  )
  const v = a?.value
  if (v?.type === "Literal") return String(v.value)
  if (
    v?.type === "JSXExpressionContainer" &&
    v.expression.type === "Literal" &&
    typeof v.expression.value === "string"
  )
    return v.expression.value
  return ""
}
const srBlank = {
  meta: {
    type: "problem",
    docs: {
      description:
        "시각적으로 숨긴 텍스트(.kui-sr-only)를 블록 앞뒤 · 블록 사이에 두지 않는다 — NVDA가 공백만 든 줄을 「빈줄」로 읽는다",
    },
    schema: [],
  },
  create(context) {
    // ②는 패키지 SrGap(components/core/sr-gap.tsx — 공백 의사 요소)만 — 데모 전용 _sr-gap(Tailwind sr-only · 공백 글)은 의사 요소가 없다
    let pkgGap = false
    const check = (node) => {
      const kids = node.children
      if (
        node.type === "JSXElement" &&
        /(^|\s)kui-sr-only(\s|$)/.test(classOf(node))
      ) {
        const inner = kids.find(isBlockTag)
        if (inner)
          context.report({
            node: inner,
            message: `시각적으로 숨긴 텍스트(.kui-sr-only)가 블록 <${tagOf(inner)}>을 품는다 — 앞뒤 공백 의사 요소가 공백만 든 줄이 되어 NVDA가 「빈줄」로 읽는다. className "kui-sr-block"(의사 요소 없는 숨김)으로(결정 183 N2)`,
          })
      }
      for (let i = 0; i < kids.length; i++) {
        if (!pkgGap || tagOf(kids[i]) !== "SrGap") continue
        let p = i - 1
        while (p >= 0 && skip(kids[p])) p--
        let n = i + 1
        while (n < kids.length && skip(kids[n])) n++
        const a = kids[p]
        const b = kids[n]
        if ((!a || isBlockTag(a)) && (!b || isBlockTag(b)) && (a || b))
          context.report({
            node: kids[i],
            message:
              "SrGap이 블록 사이(또는 블록 옆 홀로)에 있다 — 공백만 든 줄이 되어 NVDA가 「빈줄」로 읽는다. 블록 사이는 줄이 나뉘어 띄울 일이 없으니 지우고, 링크 · 버튼 이름 안이면 뒤 블록의 글 첫머리로(결정 183 N2)",
          })
      }
    }
    return {
      ImportDeclaration(node) {
        if (
          /^kriedombu-ui$|core\/sr-gap(\.tsx)?$/.test(
            String(node.source.value)
          ) &&
          node.specifiers.some((x) => x.local.name === "SrGap")
        )
          pkgGap = true
      },
      JSXElement: check,
      JSXFragment: check,
    }
  },
}

// 컴포넌트는 운영에서 그리다 던지지 않는다(결정 198 ④ · D18 E8) — 속성을 잘못 쓴 것은 개발 때만 던져 알리고 운영에서는 조용히 넘긴다.
// 운영에서 던지면 화면 전체가 가장 가까운 오류 경계(error.tsx — 없으면 루트)로 바뀐다(DataTable rowName · SideNav.Root 밖 하위 컴포넌트가 그랬음).
// 허용: throw가 `process.env.NODE_ENV !== "production"`을 묻는 if 안 · 같은 함수 앞에 `if (process.env.NODE_ENV === "production") return` ·
// 같은 줄이나 윗줄 「kui-allow dev-throw: 이유」 · 파일 머리 「kui-allow-file dev-throw: 이유」(그리는 중이 아닌 설정 함수 — create-theme)
const DEV_TEST = /process\.env\.NODE_ENV\s*!==?\s*["']production["']/
const PROD_TEST = /process\.env\.NODE_ENV\s*===?\s*["']production["']/
const devThrow = {
  meta: {
    type: "problem",
    docs: {
      description:
        "컴포넌트는 운영에서 그리다 던지지 않는다 — 개발 때만 던지고 운영에서는 넘긴다(결정 198 ④)",
    },
    schema: [],
  },
  create(context) {
    const src = context.sourceCode
    const fileAllow = src
      .getAllComments()
      .some((c) => /kui-allow-file dev-throw:\s*\S/.test(c.value))
    const lineAllow = (node) =>
      src
        .getAllComments()
        .some(
          (c) =>
            /kui-allow dev-throw:\s*\S/.test(c.value) &&
            c.loc.end.line >= node.loc.start.line - 1 &&
            c.loc.start.line <= node.loc.start.line
        )
    const guarded = (node) => {
      let child = node
      for (let p = node.parent; p; child = p, p = p.parent) {
        if (
          p.type === "IfStatement" &&
          p.consequent === child &&
          DEV_TEST.test(src.getText(p.test))
        )
          return true
        if (FN.has(p.type)) {
          // 함수 몸 앞쪽의 「운영이면 돌아감」
          const body = p.body?.type === "BlockStatement" ? p.body.body : []
          return body.some(
            (st) =>
              st.range[1] <= node.range[0] &&
              st.type === "IfStatement" &&
              PROD_TEST.test(src.getText(st.test)) &&
              (st.consequent.type === "ReturnStatement" ||
                (st.consequent.type === "BlockStatement" &&
                  st.consequent.body.at(-1)?.type === "ReturnStatement"))
          )
        }
      }
      return false
    }
    return {
      ThrowStatement(node) {
        if (fileAllow || guarded(node) || lineAllow(node)) return
        context.report({
          node,
          message:
            '컴포넌트가 운영에서도 던진다 — 화면 전체가 오류 경계로 바뀐다. 개발 때만 던지고(if (process.env.NODE_ENV !== "production") throw …) 운영에서는 조용히 넘긴다(결정 198 ④). 그리는 중이 아닌 설정 함수면 「kui-allow dev-throw: 이유」',
        })
      },
    }
  },
}

export const kuiLocalPlugin = {
  meta: { name: "kriedombu-ui-local" },
  rules: {
    "render-state": renderState,
    "sr-gap": srGap,
    "sr-blank": srBlank,
    "dev-throw": devThrow,
  },
}
