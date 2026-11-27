"use client"

import { Prose, TextLink } from "kriedombu-ui"

import { EN60, Section } from "./_section"

const COLS = Array.from({ length: 16 }, (_, i) => `${i + 1}월`)

export default function ProseDemo() {
  return (
    <>
      <Section id="terms" title="약관">
        <Prose data-testid="prose">
          <h2 data-testid="h">개인정보 처리방침</h2>
          <p data-testid="p">
            신청을 접수하고 결과를 알려드리기 위해 아래 정보를 받습니다. 자세한
            내용은{" "}
            <a href="#terms" data-testid="a">
              수집 항목
            </a>
            에서 볼 수 있고,{" "}
            <TextLink href="/parts/prose?more=1" data-testid="tl">
              처리 위탁
            </TextLink>
            도 함께 봅니다. 긴 글을 읽을 때의 줄 사이와 줄 길이를 봅니다.
            띄어쓰기에서만 줄을 바꾸고 낱말 가운데에서는 끊지 않습니다.
          </p>
          <h3 data-testid="h3">1. 보관 기간</h3>
          <ol data-testid="ol">
            <li>접수일부터 1년 동안 보관합니다.</li>
            <li>기간이 지나면 자동으로 삭제합니다.</li>
          </ol>
          <h3>2. 받는 항목</h3>
          <ul>
            <li>회사 이름 · 담당자 이름</li>
            <li>연락처</li>
          </ul>
          <h3>3. 월별 보관 건수</h3>
          <Prose.Table data-testid="table" label="월별 보관 건수 표">
            <thead>
              <tr>
                <th scope="col">항목</th>
                {COLS.map((c) => (
                  <th key={c} scope="col">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">건수</th>
                {COLS.map((c, i) => (
                  <td key={c}>{(i + 1) * 12}</td>
                ))}
              </tr>
            </tbody>
          </Prose.Table>
          <h3>메일 초안(줄바꿈 그대로)</h3>
          <Prose.Pre data-testid="pre">
            {`Dear Buyer,\n\nThe quantity on the invoice is 1,100.\nPlease confirm.\n\nBest regards\n${EN60}`}
          </Prose.Pre>
        </Prose>
      </Section>
    </>
  )
}
