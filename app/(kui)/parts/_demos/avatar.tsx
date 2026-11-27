"use client"

import { Avatar, Person } from "kriedombu-ui"

import { KO60, Section } from "./_section"
import { MISSING, SHOTS } from "./_photos"

export default function AvatarDemo() {
  return (
    <>
      <Section id="sizes" title="크기 — 첫 글자">
        <div className="demo-row">
          <Avatar data-testid="lg" name="김민지" />
          <Avatar data-testid="md" name="김민지" size="md" />
          <Avatar data-testid="sm" name="김민지" size="sm" />
          <Avatar data-testid="text" name="김민지" size="text" />
        </div>
      </Section>
      <Section id="photo" title="사진 · 못 받은 사진">
        <div className="demo-row">
          <Avatar data-testid="photo" name="김민지" src={SHOTS[0]} />
          <Avatar data-testid="missing" name="박서준" src={MISSING} />
        </div>
      </Section>
      <Section id="names" title="한 글자 · 빈 이름 · 이모지 · 앞 빈칸 · 영문">
        <div className="demo-row">
          <Avatar data-testid="one" name="김" />
          <Avatar data-testid="blank" name="" />
          <Avatar data-testid="emoji" name="👩🏻‍💻 개발팀" />
          <Avatar data-testid="space" name="  이서연" />
          <Avatar data-testid="latin" name="jane doe" />
        </div>
      </Section>
      <Section id="alone" title="혼자 선 아바타">
        <Avatar data-testid="alone" name="김민지" isAlone />
      </Section>
      <Section id="person" title="사람(이름이 옆에)">
        <div className="demo-col">
          <Person data-testid="person" name="김민지" description="구매 담당" />
          <Person data-testid="person-one" name="이서연" />
          <div style={{ width: 300 }}>
            <Person
              data-testid="person-long"
              name={KO60}
              description="구매 담당"
            />
          </div>
        </div>
      </Section>
    </>
  )
}
