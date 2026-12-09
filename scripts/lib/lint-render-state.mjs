// 레포 안 부품 린트 kui-local/render-state(결정 154) — 그리는 중에도 부르는 useState 갱신 함수를 그리기 밖(사건 · 효과 · 넘김)에서도 쓰면 빨강.
// 그런 상태는 useRenderState(components/core/render-state.ts — useReducer 위)로. useState의 미리 셈(eager state)이 버려진 그리기가 남긴
// lastRenderedState와 비교해 바깥 갱신을 삼킨다(NavProgress 뒤로 가기 — 스팀덱 firefox · React #14852 · #22445). 앱 조립 린트(kriedombu-ui/eslint)에는 넣지 않는다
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

// kui-local/sr-gap(결정 174 A) — 공백만 있는 글 마디({" "} · 「{a} {b}」의 가운데)가 {식} 옆에 붙으면 빨강.
// 서버 그림은 이웃한 글 마디 사이에 <!-- -->를 끼우고, NVDA + Chromium은 주석 사이의 공백만 있는 마디를 버린다
// (「1Button」 — 스팀덱 NVDA 2026.3.2 탐침 tests/sr/gap-probe 24번 · 트리에는 공백이 남아 axe · 트리 검사로는 안 보임).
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
        // 옆에 SrGap이 있으면 낭독 경계는 그것이 맡는다(보이는 공백 + 감춘 경계)
        const gap = (c) =>
          c?.type === "JSXElement" && c.openingElement.name.name === "SrGap"
        if (gap(kids[p]) || gap(kids[n])) continue
        if (isExpr(kids[p]) || isExpr(kids[n]))
          context.report({
            node: kids[i],
            message:
              "공백만 있는 글 마디가 {식} 옆에 있다 — 서버 그림이 사이에 <!-- -->를 끼우고 NVDA가 그 공백을 버려 붙여 읽는다(「1Button」). 글 마디 하나(템플릿 글 `${a} ${b}`)로 · 보이는 칸 사이면 SrGap(components/core/sr-gap.tsx)(결정 174 A)",
          })
      }
    }
    return { JSXElement: check, JSXFragment: check }
  },
}

export const kuiLocalPlugin = {
  meta: { name: "kriedombu-ui-local" },
  rules: { "render-state": renderState, "sr-gap": srGap },
}
