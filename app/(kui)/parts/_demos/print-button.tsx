"use client"

import { useState } from "react"
import { PrintButton } from "kriedombu-ui"

import { EN60, KO60, Section } from "./_section"

export default function PrintButtonDemo() {
  const [wrapped, setWrapped] = useState(0)
  return (
    <>
      <Section id="basic" title="인쇄">
        <div className="demo-row">
          <PrintButton data-testid="print" />
          <PrintButton
            label="견적서 인쇄"
            data-testid="wrapped"
            onPress={() => setWrapped((n) => n + 1)}
          />
          <output data-testid="wrapped-count">{wrapped}</output>
        </div>
      </Section>
      <Section id="rules" title="인쇄에서 빠지고 풀리는 것">
        <div data-slot="site-header" data-testid="p-header">
          머리글
        </div>
        <div data-slot="site-footer" data-testid="p-footer">
          바닥글
        </div>
        <div data-print-hide="" data-testid="p-hide">
          화면에서만
        </div>
        <div data-slot="pagination" data-testid="p-pages">
          페이지 번호
        </div>
        <p data-testid="p-body">
          품목{" "}
          <a
            href="#item"
            data-slot="text-link"
            data-testid="p-link"
            className="text-(--link)"
            style={{ textDecoration: "underline", fontWeight: 600 }}
          >
            이중골 택배 박스
          </a>
        </p>
        <div
          data-slot="data-table"
          data-testid="p-table"
          className="overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-label="품목 표"
          style={{
            maskImage: "linear-gradient(to right, #000 80%, transparent)",
          }}
        >
          <table>
            <tbody>
              <tr>
                {Array.from({ length: 24 }, (_, i) => (
                  <td key={i} className="p-2 whitespace-nowrap">
                    열 {i + 1}
                  </td>
                ))}
                <td
                  data-pinned=""
                  data-testid="p-pin"
                  className="sticky end-0 p-2"
                  style={{ boxShadow: "-8px 0 8px -8px rgb(0 0 0 / 0.2)" }}
                >
                  합계
                </td>
                <td data-slot="row-menu" data-testid="p-menu">
                  메뉴
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div
          data-slot="columns"
          data-testid="p-columns"
          className="grid grid-cols-2"
        >
          <div>왼쪽 칸</div>
          <div>오른쪽 칸</div>
        </div>
      </Section>
      <Section id="long" title="긴 글">
        <div className="demo-col">
          <div>
            <PrintButton label={KO60} />
          </div>
          <div>
            <PrintButton label={EN60} />
          </div>
        </div>
      </Section>
    </>
  )
}
