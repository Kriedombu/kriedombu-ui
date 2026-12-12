"use client"

import { useState } from "react"
import { Button, Gallery, type GalleryImage } from "kriedombu-ui"

import { KO60, Section } from "./_section"
import { MISSING, SHOTS } from "./_photos"
import { TestOut } from "./_test-out"

const NAME = "이중골 택배 박스 A-12"
const img = (id: string, src: string | null): GalleryImage => ({
  id,
  large: src,
  small: src,
})
/** 셋째가 깨진 다섯 장 */
const FIVE = [
  img("a", SHOTS[0]),
  img("b", SHOTS[1]),
  img("c", MISSING),
  img("d", SHOTS[3]),
  img("e", SHOTS[4]),
]
/** 스크린샷 비교 짝(데모 90r)과 같은 다섯 장 — 모두 받음. 데모처럼 크기 없이 viewBox만(크기를 적으면 400으로 그린 뒤 늘려 가장자리가 번짐) */
const BARE = encodeURIComponent(' width="400" height="400"')
const FIVE_OK = SHOTS.map((src, i) => img(`ok${i}`, src.replace(BARE, "")))
const TWENTY = Array.from({ length: 20 }, (_, i) => img(`t${i}`, SHOTS[i % 5]))

export default function GalleryDemo() {
  const [changes, setChanges] = useState(0)
  const [at, setAt] = useState(0)
  const [ctl, setCtl] = useState(1)
  return (
    <>
      <Section id="five" title="다섯 장(셋째가 깨짐)">
        <div style={{ maxWidth: 480 }}>
          <Gallery
            data-testid="g5"
            label={NAME}
            images={FIVE}
            onChange={(i) => {
              setChanges((n) => n + 1)
              setAt(i)
            }}
          />
        </div>
        <p className="demo-row">
          <TestOut data-testid="g5-count">{changes}</TestOut>
          <TestOut data-testid="g5-at">{at}</TestOut>
        </p>
      </Section>
      <Section id="five-ok" title="시안 90r과 같은 다섯 장(모두 받음)">
        <div style={{ maxWidth: 480 }}>
          <Gallery
            data-testid="g5-ok"
            label={`${NAME}(데모와 같은 장)`}
            images={FIVE_OK}
          />
        </div>
      </Section>
      <Section id="one" title="한 장 · 0장 · 같은 주소 두 장">
        <div className="demo-row" style={{ alignItems: "start" }}>
          <div style={{ width: 200, maxWidth: "100%" }}>
            <Gallery data-testid="g1" label={NAME} images={[FIVE[0]]} />
          </div>
          <div style={{ width: 200, maxWidth: "100%" }}>
            <Gallery data-testid="g0" label={NAME} images={[]} />
          </div>
          <div style={{ width: 240, maxWidth: "100%" }}>
            <Gallery
              data-testid="gsame"
              label="같은 주소"
              images={[img("s1", SHOTS[1]), img("s2", SHOTS[1])]}
            />
          </div>
        </div>
      </Section>
      <Section id="start" title="처음 장 · 조절 · 벗어난 index · 4:5">
        <div className="demo-row" style={{ alignItems: "start" }}>
          <div style={{ width: 240, maxWidth: "100%" }}>
            <Gallery
              data-testid="gdef"
              label="처음 셋째"
              images={FIVE}
              defaultIndex={2}
            />
          </div>
          <div style={{ width: 240, maxWidth: "100%" }}>
            <Gallery
              data-testid="gctl"
              label="조절"
              images={FIVE}
              index={ctl}
              onChange={setCtl}
            />
            <div className="demo-row">
              <Button
                variant="outline"
                data-testid="gctl-first"
                onPress={() => setCtl(0)}
              >
                첫 장
              </Button>
              <TestOut data-testid="gctl-at">{ctl}</TestOut>
            </div>
          </div>
          <div style={{ width: 240, maxWidth: "100%" }}>
            <Gallery
              data-testid="gout"
              label="벗어난 index"
              images={FIVE}
              index={99}
            />
          </div>
          <div style={{ width: 240, maxWidth: "100%" }}>
            <Gallery
              data-testid="g45"
              label="세로 사진"
              images={FIVE}
              ratio="4:5"
            />
          </div>
        </div>
      </Section>
      <Section id="many" title="작은 사진 20장 — 부모 328 · 288">
        <div className="demo-row" style={{ alignItems: "start" }}>
          <div style={{ width: 328, maxWidth: "100%" }}>
            <Gallery data-testid="g20a" label="스무 장" images={TWENTY} />
          </div>
          <div style={{ width: 288, maxWidth: "100%" }}>
            <Gallery data-testid="g20b" label="스무 장 좁게" images={TWENTY} />
          </div>
        </div>
      </Section>
      <Section id="long" title="긴 이름">
        <div style={{ maxWidth: 360 }}>
          <Gallery label={KO60} images={FIVE.slice(0, 2)} />
        </div>
      </Section>
    </>
  )
}
