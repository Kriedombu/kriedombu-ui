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

export const kuiLocalPlugin = {
  meta: { name: "kriedombu-ui-local" },
  rules: { "render-state": renderState },
}
