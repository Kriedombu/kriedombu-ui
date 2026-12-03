import { Chip } from "@heroui/react"
import { Panel } from "kriedombu-ui"

export default function Bad() {
  return (
    <div className="rounded-xl border p-4">
      <Panel title="주문" className="mt-2" />
      <Chip>새것</Chip>
    </div>
  )
}
