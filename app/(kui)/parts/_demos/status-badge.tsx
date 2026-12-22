"use client"

import { useState } from "react"
import { Clock, Package, Pencil, Truck } from "lucide-react"
import { Button, StatusBadge, StatusIcon, Tag } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"
import { Spaced } from "./_sr-gap"

const TONES = ["info", "success", "warning", "danger", "neutral"] as const
const KINDS = ["success", "warning", "danger", "info"] as const
const SIZES = [12, 14, 16, 20] as const
const ROWS = [
  ["OR-1124-03", "warning", "승인 대기"],
  ["OR-1124-02", "info", "배송 중"],
  ["OR-1123-11", "success", "배송 완료"],
  ["OR-1123-09", "danger", "취소"],
  ["OR-1122-04", "neutral", "임시 저장"],
] as const

export default function StatusBadgeDemo() {
  const [done, setDone] = useState(false)
  return (
    <>
      <Section id="tones" title="다섯 tone">
        <div className="demo-row" data-testid="tones">
          <Spaced>
            {TONES.map((t) => (
              <StatusBadge key={t} tone={t} data-testid={t}>
                배송 완료
              </StatusBadge>
            ))}
            <StatusBadge data-testid="default">임시 저장</StatusBadge>
          </Spaced>
        </div>
      </Section>
      <Section id="icons" title="앱의 아이콘">
        <div className="demo-row">
          <Spaced>
            <StatusBadge tone="info" icon={Package} data-testid="box">
              출고 준비
            </StatusBadge>
            <StatusBadge tone="info" icon={Truck}>
              배송 중
            </StatusBadge>
            <StatusBadge icon={Pencil}>임시 저장</StatusBadge>
            <StatusBadge tone="warning" icon={Clock} data-testid="clock">
              승인 대기
            </StatusBadge>
            <StatusBadge tone="success" icon={null} data-testid="no-icon">
              아이콘 없음
            </StatusBadge>
          </Spaced>
        </div>
      </Section>
      <Section
        id="sizes"
        title="크기 — md(기본) · lg · xl(멀리서 읽는 상태 밴드)"
        note="xl은 사이니지 · 대기 화면의 상태 이름 — 알림 종류를 앞에 읽는 Alert 대신 · 글 28 굵게 · 아이콘은 글 크기"
      >
        <div className="demo-col">
          {(["md", "lg", "xl"] as const).map((s) => (
            <div key={s} className="demo-row">
              <Spaced>
                <StatusBadge size={s} tone="success" data-testid={`size-${s}`}>
                  운행 중
                </StatusBadge>
                <StatusBadge size={s} tone="info" data-testid={`size-${s}-i`}>
                  곧 도착
                </StatusBadge>
                <StatusBadge size={s} tone="warning" icon={Clock}>
                  지연
                </StatusBadge>
              </Spaced>
            </div>
          ))}
        </div>
      </Section>
      <Section id="tags" title="태그">
        <div className="demo-row">
          <Spaced>
            <Tag data-testid="tag">전시</Tag>
            <Tag>2027.01.11 - 2027.01.20</Tag>
            {[0, 1, 99, 100].map((n) => (
              <Tag key={n} data-testid={`tag-${n}`}>
                {`수정 ${n}회`}
              </Tag>
            ))}
          </Spaced>
        </div>
      </Section>
      <Section id="table" title="표 — 왼쪽 시작이 같고 열 너비 고정">
        <div
          className="demo-scroll"
          data-scroll-x=""
          tabIndex={0}
          role="region"
          aria-label="주문 표"
        >
          <table data-testid="table" style={{ width: "100%" }}>
            <thead>
              <tr>
                <th style={{ textAlign: "start", width: 120 }}>주문번호</th>
                <th style={{ textAlign: "start", width: 160 }}>상태</th>
                <th style={{ textAlign: "start" }}>거래처</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([no, tone, text], i) => (
                <tr key={no}>
                  <td>{no}</td>
                  <td>
                    <StatusBadge tone={i === 0 && done ? "success" : tone}>
                      {i === 0 && done ? "완료" : text}
                    </StatusBadge>
                  </td>
                  <td data-testid={`co-${i}`}>나란상사</td>
                </tr>
              ))}
              <tr>
                <td>OR-1</td>
                <td>
                  <StatusBadge tone="warning" data-testid="cell-long">
                    {KO60}
                  </StatusBadge>
                </td>
                <td>나란상사</td>
              </tr>
            </tbody>
          </table>
        </div>
        <Button
          variant="outline"
          data-testid="change"
          onPress={() => setDone(true)}
        >
          상태 변경
        </Button>
      </Section>
      <Section id="long" title="긴 글(표 밖 — 부모보다 길 때만 줄바꿈)">
        <Spaced>
          <StatusBadge tone="info" data-testid="long-ko">
            {KO60}
          </StatusBadge>
          <StatusBadge tone="danger" data-testid="long-en">
            {EN60}
          </StatusBadge>
          <Tag data-testid="tag-long">{KO60}</Tag>
        </Spaced>
        <div className="demo-row" style={{ flexWrap: "nowrap" }}>
          <Spaced>
            <span>제목</span>
            <StatusBadge tone="success" data-testid="beside">
              접수 중
            </StatusBadge>
            <span style={{ minWidth: 0 }}>{KO60}</span>
          </Spaced>
        </div>
      </Section>
      <Section id="status-icons" title="상태 아이콘 한 세트(12 · 14 · 16 · 20)">
        <div className="demo-row">
          {KINDS.flatMap((k) =>
            SIZES.map((s) => (
              <StatusIcon
                key={k + s}
                kind={k}
                size={s}
                data-testid={`icon-${k}-${s}`}
              />
            ))
          )}
        </div>
      </Section>
    </>
  )
}
