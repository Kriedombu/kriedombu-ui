"use client"

import { useState } from "react"
import { Wine } from "lucide-react"
import { Button, Photo } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { BOTTLE, BROKEN, MISSING, SCREEN, SHOTS, SLOW } from "./_photos"

const W = (w: number) => ({ width: w, maxWidth: "100%" })
/** 시드 여섯 — 색 1-6이 하나씩 나오는 시드(components/photo/tone.ts) · 표지 글 */
const COVERS = [
  ["item-05", "달빛 아래 도서관", "한서윤 지음"],
  ["item-08", "숲의 시간", "이도현 지음"],
  ["item-19", "푸른 문장", "박지아 지음"],
  ["item-02", "오래된 지도", "최민재 지음"],
  ["item-06", "겨울 정원", "정하린 지음"],
  ["item-01", "바다의 기억", "윤서준 지음"],
] as const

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
      <Section id="none" title="없음 — 자리 표시자">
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
            <Photo
              data-testid="early"
              src={BROKEN}
              alt="하이드레이션 전에 깨진 사진"
            />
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
      <Section id="text" title="자리 표시자 글(이미지 준비 중)">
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
        title="받는 중 · 첫 행만 eager · 가장 큰 이미지만 우선"
      >
        <div className="demo-row">
          <div style={W(160)}>
            <Photo data-testid="slow" src={SLOW} alt="느린 사진" />
          </div>
          <div style={W(160)}>
            <Photo
              data-testid="eager"
              src={SHOTS[2]}
              alt="첫 행"
              loading="eager"
            />
          </div>
          <div style={W(160)}>
            <Photo data-testid="lazy" src={SHOTS[3]} alt="아래 행" />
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
      <Section id="ratio-more" title="비율 넷 — 2:3 · 3:4 · 4:3 · 16:9">
        <div className="demo-row">
          {(["2:3", "3:4", "4:3", "16:9"] as const).map((r, i) => (
            <div key={r} style={W(160)}>
              <Photo
                data-testid={`r-${r.replace(":", "-")}`}
                src={SHOTS[i]}
                alt={`비율 ${r}`}
                ratio={r}
                fit="cover"
              />
            </div>
          ))}
        </div>
      </Section>
      <Section
        id="ratio-screen"
        title="16:10 — 화면 · 녹화 비율"
        note="화면 캡처 · 움직이는 예시(800×500 등). contain이어도 빈 밴드가 없음 — 16:9 contain과 견줌"
      >
        <div className="demo-row">
          <div style={W(320)}>
            <Photo
              data-testid="r-16-10"
              src={SCREEN}
              alt="목록 화면 예시"
              ratio="16:10"
              fit="contain"
            />
          </div>
          <div style={W(320)}>
            <Photo
              data-testid="r-16-9-contain"
              src={SCREEN}
              alt="목록 화면 예시 16:9"
              ratio="16:9"
              fit="contain"
            />
          </div>
          <div style={W(160)}>
            <Photo
              data-testid="r-16-10-stripes"
              src={null}
              alt=""
              ratio="16:10"
              placeholder="stripes"
            />
          </div>
        </div>
      </Section>
      <Section
        id="tone"
        title="색 자리 표시자 — 시드 색 여섯 · 표지 글"
        note='placeholder="tone" — 같은 시드는 늘 같은 색(목록 · 상세가 같은 플레이스홀더). 색은 Radix Avatar soft variant(바탕 3단 · 글 12단).'
      >
        <div className="demo-row">
          {COVERS.map(([seed, title, sub], i) => (
            <div key={seed} style={W(120)}>
              <Photo
                data-testid={`tone-${i + 1}`}
                src={null}
                alt=""
                ratio="2:3"
                placeholder="tone"
                seed={seed}
                cover={{ title, sub }}
              />
            </div>
          ))}
        </div>
        <div className="demo-row">
          <div style={W(120)}>
            <Photo
              data-testid="tone-same"
              src={null}
              alt="달빛 아래 도서관 표지"
              ratio="2:3"
              placeholder="tone"
              seed="item-05"
              cover={{ title: "달빛 아래 도서관" }}
            />
          </div>
          <div style={W(120)}>
            <Photo
              data-testid="tone-failed"
              src={MISSING}
              alt="숲의 시간 표지"
              ratio="2:3"
              placeholder="tone"
              seed="item-08"
              cover={{ title: "숲의 시간", sub: "이도현 지음" }}
            />
          </div>
          <div style={W(120)}>
            <Photo
              data-testid="tone-plain"
              src={null}
              alt=""
              ratio="2:3"
              placeholder="tone"
              seed="item-19"
            />
          </div>
          <div style={W(120)}>
            <Photo
              data-testid="tone-long"
              src={null}
              alt=""
              ratio="2:3"
              placeholder="tone"
              seed="item-02"
              cover={{ title: KO60, sub: EN60 }}
            />
          </div>
          {/* 가로 영역 — 글은 짧은 변(높이)을 따라 줄어 네 줄이 영역 안 */}
          <div style={W(320)}>
            <Photo
              data-testid="tone-wide"
              src={null}
              alt=""
              ratio="16:9"
              placeholder="tone"
              seed="item-04"
              cover={{ title: KO60, sub: EN60 }}
            />
          </div>
          {/* 짧은 변 120 아래 — 글을 숨기고 색 · 위 선만 */}
          <div style={W(64)}>
            <Photo
              data-testid="tone-64"
              src={null}
              alt=""
              ratio="2:3"
              placeholder="tone"
              seed="item-06"
              cover={{ title: "겨울 정원", sub: "정하린 지음" }}
            />
          </div>
          <div style={W(160)}>
            <Photo
              data-testid="tone-image"
              src={SHOTS[1]}
              alt="사진이 있으면 사진"
              ratio="2:3"
              fit="cover"
              placeholder="tone"
              seed="item-01"
              cover={{ title: "바다의 기억" }}
            />
          </div>
        </div>
      </Section>
      <Section
        id="fill"
        title="부모 채움 · radius 없음 — ratio fill · radius none"
        note='ratio="fill"은 비율 대신 부모 영역(너비 · 높이)을 채운다 — 부모에 높이가 있어야 한다. radius="none"은 영역 끝까지 닿는 그림(첫 화면 오른쪽 그림 · 배너). 색 · 자리 표시자 모양은 그대로.'
      >
        <div
          data-testid="fill-hero"
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr) minmax(0, 42%)",
            height: 160,
            maxWidth: 560,
            background: "var(--surface)",
            border: "1px solid var(--border)",
            overflow: "hidden",
          }}
        >
          <p style={{ margin: 0, padding: 16 }}>첫 화면 텍스트 영역</p>
          <Photo
            data-testid="fill-none"
            src={null}
            alt=""
            ratio="fill"
            radius="none"
            placeholder="stripes"
          />
        </div>
        <div className="demo-row">
          <div style={{ ...W(240), height: 120 }}>
            <Photo
              data-testid="fill-photo"
              src={SHOTS[2]}
              alt="부모 높이를 채운 사진"
              ratio="fill"
              fit="cover"
            />
          </div>
          <div style={{ ...W(160), height: 96 }}>
            <Photo
              data-testid="fill-tone"
              src={null}
              alt=""
              ratio="fill"
              radius="none"
              placeholder="tone"
              seed="item-19"
              cover={{ title: "푸른 문장", sub: "박지아 지음" }}
            />
          </div>
        </div>
      </Section>
      <Section
        id="stripes"
        title="줄무늬 자리 표시자"
        note='placeholder="stripes" — 안내 · 배너 그림이 아직 없을 때. 줄은 surface-tertiary · 바탕은 템플릿의 surface-secondary.'
      >
        <div className="demo-row">
          <div style={W(240)}>
            <Photo
              data-testid="stripes"
              src={null}
              alt=""
              ratio="16:9"
              placeholder="stripes"
            />
          </div>
          <div style={W(240)}>
            <Photo
              data-testid="stripes-text"
              src={null}
              alt="안내 그림"
              ratio="16:9"
              placeholder="stripes"
              fallbackText="이미지 준비 중"
            />
          </div>
          <div style={W(160)}>
            <Photo
              data-testid="stripes-failed"
              src={MISSING}
              alt="받지 못한 안내 그림"
              ratio="4:3"
              placeholder="stripes"
            />
          </div>
        </div>
      </Section>
    </>
  )
}
