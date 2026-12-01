"use client"

import { useState } from "react"
import { Wine } from "lucide-react"
import { Button, Photo } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { BOTTLE, BROKEN, MISSING, SHOTS, SLOW } from "./_photos"

const W = (w: number) => ({ width: w, maxWidth: "100%" })

export default function PhotoDemo() {
  const [fixed, setFixed] = useState(false)
  return (
    <>
      <Section id="ratio" title="비율 둘 · 채우기">
        <div className="demo-row">
          <div style={W(160)}>
            <Photo data-testid="bottle" src={BOTTLE} alt="사케 병" />
          </div>
          <div style={W(160)}>
            <Photo
              data-testid="r45"
              src={SHOTS[0]}
              alt="택배 박스"
              ratio="4:5"
            />
          </div>
          <div style={W(160)}>
            <Photo
              data-testid="cover"
              src={BOTTLE}
              alt="사케 병 채움"
              fit="cover"
            />
          </div>
        </div>
      </Section>
      <Section id="none" title="없음 — 자리표시">
        <div className="demo-row">
          <div style={W(160)}>
            <Photo data-testid="none" src={null} alt="무선 키보드" />
          </div>
          <div style={W(160)}>
            <Photo data-testid="none-deco" src={null} alt="" />
          </div>
          <div style={W(160)}>
            <Photo data-testid="empty-src" src="" alt="빈 주소" />
          </div>
          <div style={W(160)}>
            <Photo
              data-testid="icon"
              src={null}
              alt="와인"
              fallbackIcon={<Wine strokeWidth={1.2} />}
            />
          </div>
        </div>
      </Section>
      <Section id="failed" title="받지 못함">
        <div className="demo-row">
          <div style={W(160)}>
            <Photo data-testid="fail" src={MISSING} alt="무선 키보드" />
          </div>
          <div style={W(160)}>
            <Photo data-testid="fail-deco" src={MISSING} alt="" />
          </div>
          <div style={W(160)}>
            <Photo data-testid="early" src={BROKEN} alt="붙기 전에 깨진 사진" />
          </div>
          <div style={W(160)}>
            <Photo
              data-testid="swap"
              src={fixed ? SHOTS[1] : BROKEN}
              alt="주소 교체"
            />
          </div>
        </div>
        <div className="demo-row">
          <Button
            variant="outline"
            data-testid="swap-btn"
            onPress={() => setFixed((v) => !v)}
          >
            주소 교체
          </Button>
        </div>
      </Section>
      <Section id="text" title="자리표시 글(이미지 준비 중)">
        <div className="demo-row">
          <div style={W(64)}>
            <Photo
              data-testid="text64"
              src={null}
              alt="상품"
              fallbackText="이미지 준비 중"
            />
          </div>
          <div style={W(160)}>
            <Photo
              data-testid="text160"
              src={MISSING}
              alt="상품"
              ratio="4:5"
              fallbackText="이미지 준비 중"
            />
          </div>
        </div>
      </Section>
      <Section
        id="loading"
        title="받는 중 · 첫 줄만 eager · 가장 큰 이미지만 우선"
      >
        <div className="demo-row">
          <div style={W(160)}>
            <Photo data-testid="slow" src={SLOW} alt="느린 사진" />
          </div>
          <div style={W(160)}>
            <Photo
              data-testid="eager"
              src={SHOTS[2]}
              alt="첫 줄"
              loading="eager"
            />
          </div>
          <div style={W(160)}>
            <Photo data-testid="lazy" src={SHOTS[3]} alt="아래 줄" />
          </div>
          <div style={W(160)}>
            <Photo
              data-testid="priority"
              src={SHOTS[4]}
              alt="가장 큰 그림"
              isPriority
            />
          </div>
        </div>
      </Section>
      <Section id="long" title="긴 대체 글">
        <div className="demo-row">
          <div style={W(160)}>
            <Photo data-testid="long-ko" src={MISSING} alt={KO60} />
          </div>
          <div style={W(160)}>
            <Photo src={null} alt={EN60} fallbackText={EN60} />
          </div>
        </div>
      </Section>
      <Section id="many" title="많음 — 열두 장">
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fill, minmax(min(96px, 100%), 1fr))",
            gap: 12,
          }}
        >
          {Array.from({ length: 12 }, (_, i) => (
            <Photo
              key={i}
              src={i % 4 === 3 ? MISSING : i % 5 === 4 ? null : SHOTS[i % 5]}
              alt=""
            />
          ))}
        </div>
      </Section>
    </>
  )
}
