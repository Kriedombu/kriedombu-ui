"use client"
import { Prose } from "kriedombu-ui"

export default function Preview() {
  return (
    <Prose>
      <h2>개인정보 처리방침</h2>
      <p>
        회원 가입과 문의 답변을 위해 아래 정보를 받고, 탈퇴하면 바로 지웁니다.
      </p>
      <ul>
        <li>이름 · 이메일</li>
        <li>소속 팀</li>
      </ul>
    </Prose>
  )
}
