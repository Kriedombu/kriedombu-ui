"use client"
import { OTPField } from "kriedombu-ui"

export default function Preview() {
  return (
    <OTPField
      label="인증번호"
      defaultValue="482"
      description="문자로 받은 6자리를 입력해 주십시오."
    />
  )
}
