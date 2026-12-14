"use client"
import { BANK_OTHER, BankField } from "kriedombu-ui"

const BANKS = ["국민은행", "신한은행", "우리은행", "하나은행"]

export default function Preview() {
  return (
    <BankField
      label="정산 은행"
      banks={BANKS}
      defaultValue={{ bank: BANK_OTHER, other: "새마을금고" }}
    />
  )
}
