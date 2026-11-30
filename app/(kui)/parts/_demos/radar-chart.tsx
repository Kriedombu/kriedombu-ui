import { AxisBars, RadarChart } from "kriedombu-ui"

import { RadarChange } from "./_radar-change"
import { EN60, KO60, Section } from "./_section"

const AXES = ["단맛", "신맛", "감칠맛", "바디", "향", "여운"]
const SAKE = [0.7, 0.45, 0.8, 0.5, 0.9, 0.6]
const six = (values: number[], labels = AXES) =>
  labels.map((label, i) => ({ label, value: values[i] }))
const ENDS = [
  ["드라이", "스위트"],
  ["부드러움", "산뜻함"],
  ["담백함", "진함"],
  ["가벼움", "무거움"],
  ["은은함", "화려함"],
  ["짧음", "긺"],
]

/** 99 맛 그래프 · 축 막대 — 서버 컴포넌트로 그린다 */
export default function RadarDemo() {
  return (
    <>
      <Section id="sake" title="여섯 축 — 사케 상세">
        <div className="demo-row" style={{ alignItems: "start" }}>
          <RadarChart data-testid="radar" label="맛" data={six(SAKE)} />
          <RadarChart
            data-testid="radar0"
            label="맛 0"
            data={six([0, 0, 0, 0, 0, 0])}
          />
          <RadarChart
            data-testid="radar1"
            label="맛 1"
            data={six([1, 1, 1, 1, 1, 1])}
          />
        </div>
      </Section>
      <Section
        id="change"
        title="처음 보일 때 · 값이 바뀔 때 영역이 가운데에서 펼쳐짐 0.42초(W2 D2 99)"
      >
        <RadarChange />
      </Section>
      <Section id="axes" title="다섯 · 일곱 축 · 범위 밖 값(1.4 · -0.2 · 없음)">
        <div className="demo-row" style={{ alignItems: "start" }}>
          <RadarChart
            data-testid="radar5"
            label="다섯"
            data={six([0.5, 0.6, 0.7, 0.8, 0.9], AXES.slice(0, 5))}
          />
          <RadarChart
            data-testid="radar7"
            label="일곱"
            data={six([0.5, 0.6, 0.7, 0.8, 0.9, 0.4, 0.3], [...AXES, "탄산"])}
          />
          <RadarChart
            data-testid="radar-clamp"
            label="범위 밖"
            data={six([1.4, -0.2, Number.NaN, 0.5, 0.5, 0.5])}
          />
        </div>
      </Section>
      <Section
        id="long"
        title="축 이름 8자 · 한글 60자 · 영문 60자 · 좁은 부모"
      >
        <div className="demo-row" style={{ alignItems: "start" }}>
          <RadarChart
            data-testid="radar8"
            label="여덟 자"
            data={six(SAKE, ["부드러운목넘김감", ...AXES.slice(1)])}
          />
          <RadarChart
            data-testid="radar-long"
            label="긴 이름"
            data={six(SAKE, [KO60, EN60, ...AXES.slice(2)])}
          />
          <div data-testid="radar-narrow-box" style={{ width: 160 }}>
            <RadarChart
              data-testid="radar-narrow"
              label="좁게"
              data={six(SAKE)}
            />
          </div>
        </div>
      </Section>
      <Section id="bars" title="축 막대 — 이름 · 막대 · 값 · 양 끝 이름">
        <div style={{ maxWidth: 360 }}>
          <AxisBars
            data-testid="axis"
            label="맛"
            data={AXES.map((label, i) => ({
              label,
              value: SAKE[i],
              start: ENDS[i][0],
              end: ENDS[i][1],
            }))}
          />
        </div>
        <div style={{ maxWidth: 288 }}>
          <AxisBars
            data-testid="axis-edge"
            label="가장자리"
            data={[
              { label: "0", value: 0, start: "없음", end: "많음" },
              { label: "1", value: 1, start: "없음", end: "많음" },
              { label: "넘침", value: 1.4, start: "없음", end: "많음" },
              { label: KO60, value: 0.5, start: KO60, end: EN60 },
            ]}
          />
        </div>
      </Section>
    </>
  )
}
