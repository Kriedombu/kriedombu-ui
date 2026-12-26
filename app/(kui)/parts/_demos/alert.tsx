"use client"

import { useState } from "react"
import {
  Alert,
  AlertActions,
  AlertList,
  AlertRejects,
  Button,
  notify,
  useCopy,
} from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { TestOut } from "./_test-out"

const TONES = ["info", "success", "warning", "danger"] as const
const ROWS = [
  ["cb", "크라프트 쇼핑백", "판매 중지된 상품입니다"],
  ["pb", "폴리 봉투(대)", "최소 주문 수량보다 적습니다"],
  ["tp", "감열 라벨지", "재고가 모자랍니다"],
] as const

/** 담지 못한 품목 — vanish면 다 지웠을 때 얼럿째 사라진다 */
function Rejects({
  id,
  count = 3,
  vanish = false,
}: {
  id: string
  count?: number
  vanish?: boolean
}) {
  const start = Array.from({ length: count }, (_, i) => {
    const [key, name, why] = ROWS[i % 3]
    const n = i < 3 ? "" : ` ${i + 1}`
    return { id: key + i, name: name + n, why }
  })
  const [rows, setRows] = useState(start)
  const [log, setLog] = useState<string[]>([])
  const [all, setAll] = useState(0)
  return (
    <div
      className="demo-col"
      data-testid={`${id}-box`}
      tabIndex={-1}
      role="group"
      aria-label="담기 결과"
    >
      {(!vanish || rows.length > 0) && (
        <Alert tone="warning" title="담지 못한 품목이 있습니다">
          <AlertRejects
            data-testid={id}
            items={rows.map((r) => ({
              id: r.id,
              name: r.name,
              text: `${r.name} — ${r.why}`,
              onRemove: () => {
                setLog((l) => [...l, r.id])
                setRows((v) => v.filter((x) => x.id !== r.id))
              },
            }))}
            onRemoveAll={() => {
              setAll((n) => n + 1)
              setRows([])
            }}
          />
        </Alert>
      )}
      <TestOut data-testid={`${id}-log`}>{log.join(",")}</TestOut>
      <TestOut data-testid={`${id}-all`}>{all}</TestOut>
    </div>
  )
}

export default function AlertDemo() {
  const copy = useCopy()
  const [late, setLate] = useState<"" | "alert" | "status">("")
  const [reloads, setReloads] = useState(0)
  const [form, setForm] = useState<"" | "bad">("")
  return (
    <>
      <Section id="tones" title="종류 넷">
        {TONES.map((t) => (
          <Alert
            key={t}
            tone={t}
            data-testid={t}
            title="한도가 얼마 남지 않았습니다"
            description="남은 한도 320,000원입니다."
          />
        ))}
        <Alert
          tone="success"
          title="주문을 받았습니다"
          data-testid="one-line"
        />
      </Section>
      <Section id="late" title="나중에 생기는 얼럿">
        <div className="demo-row">
          <Button
            variant="outline"
            data-testid="late-alert"
            onPress={() => setLate("alert")}
          >
            오류
          </Button>
          <Button
            variant="outline"
            data-testid="late-status"
            onPress={() => setLate("status")}
          >
            안내
          </Button>
        </div>
        {late && (
          <Alert
            key={late}
            data-testid="late"
            tone={late === "alert" ? "danger" : "info"}
            live={late}
            title={
              late === "alert"
                ? "주문하지 못했습니다"
                : "새 단가가 적용되었습니다"
            }
          />
        )}
      </Section>
      <Section id="actions" title="버튼 · 링크 · 목록">
        <Alert
          tone="warning"
          title="다른 곳에서 먼저 저장했습니다"
          description="내 입력은 그대로 있습니다."
        >
          <AlertActions data-testid="actions">
            <Button>내 입력으로 저장</Button>
            <Button
              variant="outline"
              data-testid="reload"
              onPress={() => setReloads((n) => n + 1)}
            >
              {copy.alert.reload}
            </Button>
          </AlertActions>
        </Alert>
        <TestOut data-testid="reloads">{reloads}</TestOut>
        <Alert tone="warning" title="확인해 주십시오">
          <AlertList
            data-testid="list"
            items={[
              "질문 2의 보기가 하나뿐입니다.",
              "태그 점수가 비어 있습니다.",
            ]}
          />
        </Alert>
        <Alert tone="info" title="목록이 비면 그리지 않음">
          <AlertList data-testid="list-empty" items={[]} />
        </Alert>
        <Alert tone="info" title="많은 목록">
          <AlertList
            data-testid="list-100"
            items={Array.from({ length: 100 }, (_, i) => `줄 ${i + 1}`)}
          />
        </Alert>
      </Section>
      <Section id="rejects" title="항목마다 이유가 있는 거절">
        <Rejects id="rej" />
        <Rejects id="vanish" vanish />
        <Rejects id="one" count={1} />
        <Rejects id="many" count={99} />
        <Rejects id="hundred" count={100} />
        <Alert tone="warning" title="모두 제거가 없는 형태">
          <AlertRejects
            data-testid="no-all"
            items={[
              {
                id: "a",
                text: "감열 라벨지 — 재고가 모자랍니다",
                removeLabel: "감열 라벨지 줄 제거",
                onRemove: () => {},
              },
            ]}
          />
        </Alert>
      </Section>
      <Section id="form" title="폼 위 얼럿 — 성공은 토스트, 거절만 위에">
        {form === "bad" && (
          <Alert
            live="alert"
            tone="danger"
            title="저장하지 못했습니다"
            description="다른 사람이 먼저 바꿨습니다."
          />
        )}
        <div className="demo-row" data-testid="form-row">
          <Button
            data-testid="form-ok"
            onPress={() => {
              setForm("")
              notify.success("저장했습니다")
            }}
          >
            저장
          </Button>
          <Button
            variant="outline"
            data-testid="form-bad"
            onPress={() => setForm("bad")}
          >
            거절되는 저장
          </Button>
        </div>
      </Section>
      <Section id="long" title="긴 글">
        <Alert tone="danger" title={KO60} description={KO60}>
          <AlertList items={[KO60, EN60]} />
          <AlertRejects
            items={[
              { id: "k", name: KO60, text: `${KO60} — ${KO60}`, onRemove() {} },
              { id: "e", name: EN60, text: `${EN60} — ${EN60}`, onRemove() {} },
            ]}
          />
        </Alert>
        <Alert tone="info" title={EN60} description={EN60} />
      </Section>
    </>
  )
}
